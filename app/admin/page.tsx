import Link from "next/link";
import { ADMIN_DASHBOARD_LINK_HREFS, ADMIN_NAV_LINKS, ADMIN_NAV_GROUPS } from "@/services/admin-nav";
import { requireAdmin } from "@/services/auth-actions";
import { getAdminDashboardCounts } from "@/services/admin-dashboard";

type DashboardStat = {
  label: string;
  href: string;
  count: number;
  highlight: boolean;
};

type DashboardLink = {
  label: string;
  href: string;
};

function DashboardCountCard({ stat }: { stat: DashboardStat }) {
  return (
    <Link
      href={stat.href}
      className={`surface-card group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/35 hover:shadow-md ${
        stat.highlight ? "border-warning-text/40 ring-1 ring-warning-text/15" : ""
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{stat.label}</p>
      <p className="mt-2 font-serif text-3xl font-semibold text-foreground transition-colors group-hover:text-primary">
        {stat.count}
      </p>
      {stat.highlight && (
        <span className="mt-3 inline-flex rounded-full bg-warning-bg px-2.5 py-0.5 text-xs font-semibold text-warning-text">
          Action needed
        </span>
      )}
    </Link>
  );
}

function DashboardLinkCard({ link }: { link: DashboardLink }) {
  return (
    <Link
      href={link.href}
      className="surface-card group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/35 hover:shadow-md"
    >
      <p className="text-sm font-medium text-foreground">{link.label}</p>
      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold">Manage →</p>
    </Link>
  );
}

export default async function AdminDashboardPage() {
  await requireAdmin();


  const countByHref = await getAdminDashboardCounts();

  const countStats: DashboardStat[] = ADMIN_NAV_LINKS.filter(
    (link) => !ADMIN_DASHBOARD_LINK_HREFS.has(link.href),
  )
    .map((link) => {
      const meta = countByHref.get(link.href);
      if (!meta) return null;
      return {
        label: link.label,
        href: link.href,
        count: meta.count,
        highlight: meta.highlight ?? false,
      };
    })
    .filter((stat): stat is DashboardStat => stat !== null);

  const actionRequiredStats = countStats.filter((s) => s.highlight);
  const normalStats = countStats.filter((s) => !s.highlight);

  const quickLinks: DashboardLink[] = ADMIN_NAV_LINKS.filter((link) =>
    ADMIN_DASHBOARD_LINK_HREFS.has(link.href),
  ).map((link) => ({
    label: link.label,
    href: link.href,
  }));

  return (
    <div>
      <p className="section-kicker">Admin overview</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">Dashboard</h1>
      <p className="mt-2 text-sm text-muted">Manage academy content and pending approvals.</p>

      {actionRequiredStats.length > 0 && (
        <section className="mt-8">
          <h2 className="font-serif text-xl font-semibold text-warning-text">Action Required</h2>
          <p className="mt-1 text-sm text-muted">Items that need your immediate attention.</p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {actionRequiredStats.map((stat) => (
              <DashboardCountCard key={stat.href} stat={stat} />
            ))}
          </div>
        </section>
      )}

      {ADMIN_NAV_GROUPS.map((group) => {
        const groupCountStats = normalStats.filter((stat) =>
          group.links.some((l) => l.href === stat.href)
        );
        const groupQuickLinks = quickLinks.filter((link) =>
          group.links.some((l) => l.href === link.href)
        );

        if (groupCountStats.length === 0 && groupQuickLinks.length === 0) {
          return null;
        }

        return (
          <section key={group.title} className="mt-10">
            <h2 className="font-serif text-xl font-semibold text-foreground">{group.title}</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.links.map((link) => {
                const countStat = groupCountStats.find((s) => s.href === link.href);
                if (countStat) return <DashboardCountCard key={countStat.href} stat={countStat} />;
                
                const quickLink = groupQuickLinks.find((q) => q.href === link.href);
                if (quickLink) return <DashboardLinkCard key={quickLink.href} link={quickLink} />;
                
                return null;
              })}
            </div>
          </section>
        );
      })}

    </div>
  );
}
