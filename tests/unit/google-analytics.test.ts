import { beforeEach, describe, expect, it, vi } from "vitest";

const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("google-auth-library", () => ({
  GoogleAuth: class {
    async getClient() {
      return { request };
    }
  },
}));

vi.mock("next/cache", () => ({
  unstable_cache: (fn: unknown) => fn,
}));

import { getSiteAnalytics, parseAnalyticsRange } from "@/services/google-analytics";

describe("parseAnalyticsRange", () => {
  it("accepts the supported ranges and defaults to 28 days", () => {
    expect(parseAnalyticsRange("7")).toBe(7);
    expect(parseAnalyticsRange("90")).toBe(90);
    expect(parseAnalyticsRange("30")).toBe(28);
    expect(parseAnalyticsRange(undefined)).toBe(28);
  });
});

describe("getSiteAnalytics", () => {
  beforeEach(() => {
    vi.stubEnv("GA4_PROPERTY_ID", "123456");
    vi.stubEnv(
      "GA_SERVICE_ACCOUNT_JSON",
      JSON.stringify({ client_email: "ga@example.test", private_key: "test-key" }),
    );
    request.mockReset();
  });

  it("maps the batch reports into summary, pages, visitors and audience", async () => {
    request.mockResolvedValue({
      data: {
        reports: [
          { rows: [{ metricValues: [{ value: "12" }, { value: "20" }, { value: "44" }, { value: "5" }] }] },
          {
            rows: [
              {
                dimensionValues: [{ value: "/courses" }],
                metricValues: [{ value: "30" }, { value: "9" }],
              },
            ],
          },
          {
            rows: [
              {
                dimensionValues: [{ value: "user-1" }],
                metricValues: [{ value: "4" }, { value: "11" }],
              },
              {
                dimensionValues: [{ value: "(not set)" }],
                metricValues: [{ value: "16" }, { value: "33" }],
              },
            ],
          },
          {
            rows: [
              {
                dimensionValues: [{ value: "India" }, { value: "mobile" }],
                metricValues: [{ value: "18" }],
              },
            ],
          },
        ],
      },
    });

    const result = await getSiteAnalytics(7);

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "https://analyticsdata.googleapis.com/v1beta/properties/123456:batchRunReports",
        method: "POST",
      }),
    );
    expect(result.summary).toEqual({ activeUsers: 12, sessions: 20, pageViews: 44, newUsers: 5 });
    expect(result.pages).toEqual([{ path: "/courses", views: 30, users: 9 }]);
    expect(result.visitors).toEqual([
      { key: "user-1", userId: "user-1", sessions: 4, pageViews: 11 },
      { key: "(not set)", userId: null, sessions: 16, pageViews: 33 },
    ]);
    expect(result.audience).toEqual([{ country: "India", device: "mobile", sessions: 18 }]);
  });

  it("rejects a malformed response instead of rendering empty numbers", async () => {
    request.mockResolvedValue({ data: { reports: [{ rows: [{ metricValues: "wrong" }] }] } });

    await expect(getSiteAnalytics(28)).rejects.toThrow("Unexpected response");
  });
});