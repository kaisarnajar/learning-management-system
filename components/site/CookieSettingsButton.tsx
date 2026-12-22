"use client";

import { openAnalyticsConsent } from "@/utils/analytics-consent";

/** Footer link that reopens the analytics consent banner. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openAnalyticsConsent} className={className}>
      Cookie settings
    </button>
  );
}