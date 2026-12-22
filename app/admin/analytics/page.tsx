import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/services/auth-actions";
import {
  ANALYTICS_RANGES,
  getAnalyticsUsers,
  getSiteAnalytics,
  getVisitorPages,
  isGaReportingConfigured,
  parseAnalyticsRange,
} from "@/services/google-analytics";

export const metadata: Metadata = { title: "Site analytics" };
export const dynamic = "force-dynamic";

const numberFormat = new Intl.NumberFormat("en-IN");

function analyticsHref(range: number, userKey?: string | null): string {
  const params = new URLSearchParams({ range: String(range) });
  if (userKey) params.set("user", userKey);
  return `/admin/analytics?${params}`;
}

function SetupNotice() {
  return (
    <div className="mt-6 rounded-lg border border-border bg-surface p-6">
      <h2 className="font-serif text-lg font-semibold text-foreground">Google Analytics is not connected</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted">
        <li>Create a GA4 property and web data stream, then set <code className="font-mono text-xs">NEXT_PUBLIC_GA_MEASUREMENT_ID</code>.</li>
        <li>Enable the Google Analytics Data API, create a service account, and set <code className="font-mono text-xs">GA4_PROPERTY_ID</code> and <code className="font-mono text-xs">GA_SERVICE_ACCOUNT_JSON</code>.</li>
        <li>Add the service-account e-mail as a Viewer on the GA4 property.</li>
        <li>In GA4, register a user-scoped custom dimension named <code className="font-mono text-xs">app_user_id</code>.</li>
      </ol>
    </div>
  );
}

function ReportTable({
  headers,
  children,
}: {
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="mt-3 overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left text-sm">
        <thead className="bg-accent-muted/40 text-xs uppercase tracking-wide text-muted">
          <tr>
            {headers.map((header, index) => (
              <th key={header} className={`px-4 py-3 ${index > 0 ? "text-right" : ""}`}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; user?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const range = parseAnalyticsRange(params.range);
  const userKey = params.user?.trim() || null;

  if (!isGaReportingConfigured()) {
    return (
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Site analytics</h1>
        <p className="mt-1 text-sm text-muted">Google Analytics 4, reported through the Data API.</p>
        <SetupNotice />
      </div>
    );
  }

  let analytics: Awaited<ReturnType<typeof getSiteAnalytics>>;
  let visitorPages: Awaited<ReturnType<typeof getVisitorPages>> = [];
  try {
    [analytics, visitorPages] = await Promise.all([
      getSiteAnalytics(range),
      userKey && userKey !== "(not set)" ? getVisitorPages(range, userKey) : Promise.resolve([]),
    ]);
  } catch (error) {
    console.error("[analytics] failed to load GA4 reports:", error);
    return (
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Site analytics</h1>
        <p className="mt-1 text-sm text-muted">Google Analytics 4, reported through the Data API.</p>
        <div className="mt-6 rounded-lg border border-destructive-text/30 bg-destructive-bg p-6 text-sm text-destructive-text">
          Could not load the reports. Check the service-account credentials, the property id, and that the
          user-scoped custom dimension <code className="font-mono text-xs">app_user_id</code> is registered in GA4.
        </div>
      </div>
    );
  }

  const users = await getAnalyticsUsers(
    analytics.visitors.flatMap((visitor) => (visitor.userId ? [visitor.userId] : [])),
  );
  const selectedUser = userKey ? users.get(userKey) : undefined;
  const selectedLabel = selectedUser
    ? (selectedUser.name ?? selectedUser.email)
    : userKey;

  const summaryCards = [
    { label: "Active users", value: analytics.summary.activeUsers },
    { label: "Sessions (visits)", value: analytics.summary.sessions },
    { label: "Page views", value: analytics.summary.pageViews },
    { label: "New users", value: analytics.summary.newUsers },
  ];

  return (
    <div>
      <h1 className="font-serif text-2xl font-bold text-foreground">Site analytics</h1>
      <p className="mt-1 text-sm text-muted">Google Analytics 4 · last {range} days.</p>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {ANALYTICS_RANGES.map((option) => (
          <Link
            key={option}
            href={analyticsHref(option, userKey)}
            className={`rounded-full border px-3 py-1.5 font-medium ${
              option === range
                ? "border-primary bg-primary-solid text-white"
                : "border-border text-muted hover:border-primary hover:text-foreground"
            }`}
          >
            {option} days
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <div key={card.label} className="rounded-lg border border-border bg-surface p-5 shadow-sm">
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-1 text-3xl font-bold text-foreground">{numberFormat.format(card.value)}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-2">
        <section>
          <h2 className="font-serif text-lg font-semibold text-foreground">Most visited pages</h2>
          <ReportTable headers={["Page", "Views", "Users"]}>
            {analytics.pages.map((page) => (
              <tr key={page.path}>
                <td className="max-w-md truncate px-4 py-3 font-mono text-xs" title={page.path}>
                  {page.path}
                </td>
                <td className="px-4 py-3 text-right">{numberFormat.format(page.views)}</td>
                <td className="px-4 py-3 text-right">{numberFormat.format(page.users)}</td>
              </tr>
            ))}
            {analytics.pages.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-muted">
                  No page views in this period.
                </td>
              </tr>
            )}
          </ReportTable>
        </section>

        <section>
          <h2 className="font-serif text-lg font-semibold text-foreground">Visitors</h2>
          <ReportTable headers={["Visitor", "Sessions", "Page views"]}>
            {analytics.visitors.map((visitor) => {
              const user = visitor.userId ? users.get(visitor.userId) : undefined;
              return (
                <tr key={visitor.key}>
                  <td className="px-4 py-3">
                    {visitor.userId ? (
                      <Link
                        href={analyticsHref(range, visitor.key)}
                        className="font-medium text-primary hover:underline"
                      >
                        {user ? (user.name ?? user.email) : "Account no longer exists"}
                      </Link>
                    ) : (
                      <span className="text-muted">Guest (not signed in)</span>
                    )}
                    {user?.name && <span className="block text-xs text-muted">{user.email}</span>}
                  </td>
                  <td className="px-4 py-3 text-right">{numberFormat.format(visitor.sessions)}</td>
                  <td className="px-4 py-3 text-right">{numberFormat.format(visitor.pageViews)}</td>
                </tr>
              );
            })}
            {analytics.visitors.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-muted">
                  No visits in this period.
                </td>
              </tr>
            )}
          </ReportTable>
        </section>
      </div>

      {userKey && userKey !== "(not set)" && (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-foreground">
              Pages viewed by {selectedLabel}
            </h2>
            <Link href={analyticsHref(range)} className="text-sm font-medium text-primary hover:underline">
              Clear visitor filter
            </Link>
          </div>
          <ReportTable headers={["Page", "Views"]}>
            {visitorPages.map((page) => (
              <tr key={page.path}>
                <td className="max-w-md truncate px-4 py-3 font-mono text-xs" title={page.path}>
                  {page.path}
                </td>
                <td className="px-4 py-3 text-right">{numberFormat.format(page.views)}</td>
              </tr>
            ))}
            {visitorPages.length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-center text-muted">
                  No page views for this visitor in the selected period.
                </td>
              </tr>
            )}
          </ReportTable>
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-serif text-lg font-semibold text-foreground">Country and device</h2>
        <ReportTable headers={["Country", "Device", "Sessions"]}>
          {analytics.audience.map((row) => (
            <tr key={`${row.country}-${row.device}`}>
              <td className="px-4 py-3">{row.country}</td>
              <td className="px-4 py-3 capitalize">{row.device}</td>
              <td className="px-4 py-3 text-right">{numberFormat.format(row.sessions)}</td>
            </tr>
          ))}
          {analytics.audience.length === 0 && (
            <tr>
              <td colSpan={3} className="px-4 py-6 text-center text-muted">
                No audience data in this period.
              </td>
            </tr>
          )}
        </ReportTable>
      </section>
    </div>
  );
}