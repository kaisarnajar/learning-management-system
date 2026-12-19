import { after } from "next/server";
import { BRAND_CONFIG } from "@/config/brand";

/**
 * IndexNow (https://www.indexnow.org) tells Bing, Yandex and other engines
 * that a URL changed, so they recrawl it within minutes instead of days.
 * The key is public by design: search engines fetch it from /<key>.txt
 * (public/c485660437c28b74e393e1653db6a988.txt) to confirm that this site sent the ping.
 */
export const INDEXNOW_KEY = "c485660437c28b74e393e1653db6a988";
const ENDPOINT = "https://api.indexnow.org/indexnow";

/** Only the production deployment pings; previews and local runs would announce the wrong host. */
function isProductionDeployment(): boolean {
  return process.env.VERCEL_ENV === "production";
}

async function submit(urls: string[]): Promise<void> {
  const site = new URL(BRAND_CONFIG.websiteUrl);
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: site.host,
        key: INDEXNOW_KEY,
        keyLocation: `${site.origin}/${INDEXNOW_KEY}.txt`,
        urlList: urls,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok && response.status !== 202) {
      console.warn(`[indexnow] ${response.status} for ${urls.length} URL(s)`);
    }
  } catch (error) {
    console.warn("[indexnow] ping failed:", error);
  }
}

/** Announces changed public pages after the response is sent. Never throws. */
export function notifyIndexNow(paths: string[]): void {
  if (!isProductionDeployment() || paths.length === 0) return;
  const origin = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const urls = [...new Set(paths.map((path) => `${origin}${path.startsWith("/") ? "" : "/"}${path}`))];
  try {
    after(() => submit(urls));
  } catch {
    void submit(urls);
  }
}
