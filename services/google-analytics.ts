import "server-only";

import { GoogleAuth } from "google-auth-library";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { prisma } from "@/utils/prisma";

const GA_SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const GA_API = "https://analyticsdata.googleapis.com/v1beta";
const REPORT_CACHE_SECONDS = 300;

export const ANALYTICS_RANGES = [7, 28, 90] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

export type AnalyticsSummary = {
  activeUsers: number;
  sessions: number;
  pageViews: number;
  newUsers: number;
};

export type AnalyticsPage = { path: string; views: number; users: number };
export type AnalyticsVisitor = {
  key: string;
  userId: string | null;
  sessions: number;
  pageViews: number;
};
export type AnalyticsAudience = { country: string; device: string; sessions: number };
export type AnalyticsVisitorPage = { path: string; views: number };

export type SiteAnalytics = {
  summary: AnalyticsSummary;
  pages: AnalyticsPage[];
  visitors: AnalyticsVisitor[];
  audience: AnalyticsAudience[];
};

const serviceAccountSchema = z.object({
  client_email: z.string().min(1),
  private_key: z.string().min(1),
});

const reportSchema = z.object({
  rows: z
    .array(
      z.object({
        dimensionValues: z.array(z.object({ value: z.string().optional() })).optional(),
        metricValues: z.array(z.object({ value: z.string().optional() })).optional(),
      }),
    )
    .optional(),
});

const batchResponseSchema = z.object({
  reports: z.array(reportSchema).optional(),
});

type GaReportRequest = {
  dateRanges: { startDate: string; endDate: string }[];
  dimensions?: { name: string }[];
  metrics: { name: string }[];
  orderBys?: unknown[];
  dimensionFilter?: unknown;
  limit?: string;
};

type GaReport = z.infer<typeof reportSchema>;

let auth: GoogleAuth | null | undefined;

/** The Data API needs a numeric GA4 property id and a service-account key. */
export function isGaReportingConfigured(): boolean {
  return Boolean(process.env.GA4_PROPERTY_ID?.trim() && process.env.GA_SERVICE_ACCOUNT_JSON?.trim());
}

function loadServiceAccount(): z.infer<typeof serviceAccountSchema> | null {
  const raw = process.env.GA_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;
  try {
    const json = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    return serviceAccountSchema.parse(JSON.parse(json));
  } catch (error) {
    console.error("[analytics] GA_SERVICE_ACCOUNT_JSON is not valid service-account JSON (raw or base64):", error);
    return null;
  }
}

function getAuth(): GoogleAuth | null {
  if (auth !== undefined) return auth;
  const account = loadServiceAccount();
  auth = account ? new GoogleAuth({ credentials: account, scopes: [GA_SCOPE] }) : null;
  return auth;
}

function dimension(row: NonNullable<GaReport["rows"]>[number], index: number): string {
  return row.dimensionValues?.[index]?.value ?? "";
}

function metric(row: NonNullable<GaReport["rows"]>[number], index: number): number {
  return Number(row.metricValues?.[index]?.value ?? 0) || 0;
}

async function runBatch(requests: GaReportRequest[]): Promise<GaReport[]> {
  const authClient = getAuth();
  const propertyId = process.env.GA4_PROPERTY_ID?.trim();
  if (!authClient || !propertyId) throw new Error("GA4 reporting is not configured.");

  const client = await authClient.getClient();
  const response = await client.request<unknown>({
    url: `${GA_API}/properties/${propertyId}:batchRunReports`,
    method: "POST",
    data: { requests },
    timeout: 15_000,
  });

  const parsed = batchResponseSchema.safeParse(response.data);
  if (!parsed.success) throw new Error("Unexpected response from the Google Analytics Data API.");
  return parsed.data.reports ?? [];
}

function dashboardRequests(days: AnalyticsRange): GaReportRequest[] {
  const dateRanges = [{ startDate: `${days}daysAgo`, endDate: "today" }];
  const bySessions = [{ metric: { metricName: "sessions" }, desc: true }];
  return [
    {
      dateRanges,
      metrics: [{ name: "activeUsers" }, { name: "sessions" }, { name: "screenPageViews" }, { name: "newUsers" }],
    },
    {
      dateRanges,
      dimensions: [{ name: "pagePathPlusQueryString" }],
      metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: "20",
    },
    {
      dateRanges,
      dimensions: [{ name: "customUser:app_user_id" }],
      metrics: [{ name: "sessions" }, { name: "screenPageViews" }],
      orderBys: bySessions,
      limit: "20",
    },
    {
      dateRanges,
      dimensions: [{ name: "country" }, { name: "deviceCategory" }],
      metrics: [{ name: "sessions" }],
      orderBys: bySessions,
      limit: "15",
    },
  ];
}

async function fetchSiteAnalytics(days: AnalyticsRange): Promise<SiteAnalytics> {
  const [summaryReport, pagesReport, visitorsReport, audienceReport] = await runBatch(dashboardRequests(days));
  const summaryRow = summaryReport?.rows?.[0];

  return {
    summary: {
      activeUsers: summaryRow ? metric(summaryRow, 0) : 0,
      sessions: summaryRow ? metric(summaryRow, 1) : 0,
      pageViews: summaryRow ? metric(summaryRow, 2) : 0,
      newUsers: summaryRow ? metric(summaryRow, 3) : 0,
    },
    pages: (pagesReport?.rows ?? []).map((row) => ({
      path: dimension(row, 0) || "/",
      views: metric(row, 0),
      users: metric(row, 1),
    })),
    visitors: (visitorsReport?.rows ?? []).map((row) => {
      const key = dimension(row, 0);
      return {
        key,
        userId: key && key !== "(not set)" ? key : null,
        sessions: metric(row, 0),
        pageViews: metric(row, 1),
      };
    }),
    audience: (audienceReport?.rows ?? []).map((row) => ({
      country: dimension(row, 0) || "Unknown",
      device: dimension(row, 1) || "Unknown",
      sessions: metric(row, 0),
    })),
  };
}

async function fetchVisitorPages(days: AnalyticsRange, userKey: string): Promise<AnalyticsVisitorPage[]> {
  const [report] = await runBatch([
    {
      dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
      dimensions: [{ name: "customUser:app_user_id" }, { name: "pagePathPlusQueryString" }],
      metrics: [{ name: "screenPageViews" }],
      dimensionFilter: {
        filter: {
          fieldName: "customUser:app_user_id",
          stringFilter: { matchType: "EXACT", value: userKey },
        },
      },
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: "50",
    },
  ]);

  return (report?.rows ?? []).map((row) => ({
    path: dimension(row, 1) || "/",
    views: metric(row, 0),
  }));
}

const cachedSiteAnalytics = unstable_cache(fetchSiteAnalytics, ["ga4-site-analytics"], {
  revalidate: REPORT_CACHE_SECONDS,
});

const cachedVisitorPages = unstable_cache(fetchVisitorPages, ["ga4-visitor-pages"], {
  revalidate: REPORT_CACHE_SECONDS,
});

export function getSiteAnalytics(days: AnalyticsRange): Promise<SiteAnalytics> {
  return cachedSiteAnalytics(days);
}

export function getVisitorPages(days: AnalyticsRange, userKey: string): Promise<AnalyticsVisitorPage[]> {
  return cachedVisitorPages(days, userKey);
}

/** Resolves the opaque ids GA returned to the academy's own user records. */
export async function getAnalyticsUsers(ids: string[]) {
  if (ids.length === 0) return new Map<string, { id: string; name: string | null; email: string }>();
  const users = await prisma.user.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, email: true },
  });
  return new Map(users.map((user) => [user.id, user]));
}

export function parseAnalyticsRange(value: string | undefined): AnalyticsRange {
  const parsed = Number(value);
  return (ANALYTICS_RANGES as readonly number[]).includes(parsed) ? (parsed as AnalyticsRange) : 28;
}