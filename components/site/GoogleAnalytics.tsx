"use client";

import Link from "next/link";
import Script from "next/script";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ANALYTICS_CONSENT_CHANGE_EVENT,
  ANALYTICS_CONSENT_OPEN_EVENT,
  clearAnalyticsCookies,
  readAnalyticsConsent,
  writeAnalyticsConsent,
  type AnalyticsConsent,
} from "@/utils/analytics-consent";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

function subscribeToConsent(onChange: () => void) {
  window.addEventListener(ANALYTICS_CONSENT_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(ANALYTICS_CONSENT_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getConsentSnapshot = () => readAnalyticsConsent();
const getServerConsentSnapshot = () => null;
const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Consent-gated GA4 tag. Nothing loads until the visitor accepts, and a
 * signed-in visitor is identified only by the opaque account id (never name
 * or e-mail). Page views are sent explicitly so App Router navigations count
 * once per page.
 */
export function GoogleAnalytics({ nonce }: { nonce?: string }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const mounted = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);
  const consent = useSyncExternalStore(subscribeToConsent, getConsentSnapshot, getServerConsentSnapshot);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [gaReady, setGaReady] = useState(false);

  const userId = session?.user?.id ?? null;

  useEffect(() => {
    const openBanner = () => setBannerOpen(true);
    window.addEventListener(ANALYTICS_CONSENT_OPEN_EVENT, openBanner);
    return () => window.removeEventListener(ANALYTICS_CONSENT_OPEN_EVENT, openBanner);
  }, []);

  // Keep GA's user identity in step with the session (and clear it on sign-out).
  // user_id is for GA's own reports; app_user_id is the user-scoped custom
  // dimension the Data API can actually return.
  useEffect(() => {
    if (!GA_ID || !gaReady || consent !== "granted") return;
    window.gtag?.("set", "user_properties", { app_user_id: userId });
    window.gtag?.("config", GA_ID, { send_page_view: false, user_id: userId });
  }, [userId, gaReady, consent]);

  useEffect(() => {
    if (!GA_ID || !gaReady || consent !== "granted") return;
    window.gtag?.("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, gaReady, consent]);

  if (!GA_ID) return null;

  const choose = (next: AnalyticsConsent) => {
    const wasGranted = consent === "granted";
    if (next === "denied") clearAnalyticsCookies();
    writeAnalyticsConsent(next);
    setBannerOpen(false);
    // A granted tag keeps running in this page; reload so withdrawing consent
    // stops it immediately.
    if (next === "denied" && wasGranted) window.location.reload();
  };

  const showBanner = mounted && (bannerOpen || consent === null);
  const loadTag = consent === "granted" && status !== "loading";

  return (
    <>
      {loadTag && (
        <>
          <Script id="ga4-init" strategy="afterInteractive" nonce={nonce}>
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('set', 'user_properties', {
                app_user_id: ${userId ? JSON.stringify(userId) : "null"}
              });
              gtag('config', '${GA_ID}', {
                send_page_view: false,
                user_id: ${userId ? JSON.stringify(userId) : "null"}
              });
            `}
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
            nonce={nonce}
            onLoad={() => setGaReady(true)}
          />
        </>
      )}

      {showBanner && (
        <div className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-4" role="dialog" aria-label="Cookie consent">
          <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-lg sm:flex-row sm:items-center">
            <p className="flex-1 text-sm leading-relaxed text-muted">
              We use Google Analytics to understand which pages are visited and how the site is used.
              You can decline; the site works the same either way. See our{" "}
              <Link href="/privacy-policy" className="font-medium text-primary hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => choose("denied")}
                className="rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent-muted/50"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => choose("granted")}
                className="rounded-md bg-primary-solid px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-solid-hover"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}