export const ANALYTICS_CONSENT_KEY = "analytics-consent";
export const ANALYTICS_CONSENT_CHANGE_EVENT = "analytics-consent-change";
export const ANALYTICS_CONSENT_OPEN_EVENT = "analytics-consent-open";

export type AnalyticsConsent = "granted" | "denied";

/** The visitor's stored choice, or null when they have not chosen yet. */
export function readAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function writeAnalyticsConsent(consent: AnalyticsConsent): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, consent);
  } catch {
    // Storage can be unavailable (private mode); the in-page choice still applies.
  }
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_CHANGE_EVENT));
}

/** Lets the footer's "Cookie settings" reopen the banner. */
export function openAnalyticsConsent(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_OPEN_EVENT));
}

/** Expire GA's cookies when consent is withdrawn. */
export function clearAnalyticsCookies(): void {
  if (typeof document === "undefined") return;
  const names = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0]?.trim())
    .filter((name): name is string => Boolean(name) && (name === "_gid" || name.startsWith("_ga")));
  if (names.length === 0) return;

  const hostname = window.location.hostname;
  const domains = new Set([hostname, `.${hostname}`]);
  const parts = hostname.split(".");
  if (parts.length > 2) domains.add(`.${parts.slice(-2).join(".")}`);

  for (const name of names) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
    }
  }
}