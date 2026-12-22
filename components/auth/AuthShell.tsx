import type { ReactNode } from "react";
import { SiteLogo } from "@/components/site/SiteLogo";

/** Two-column card used by sign-in, registration and account-recovery pages. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background py-10 sm:py-14">
      <div className="page-shell">
        <div className="surface-card mx-auto grid max-w-4xl overflow-hidden md:grid-cols-[0.85fr_1.15fr]">
          <aside className="relative isolate flex flex-col justify-between gap-8 overflow-hidden bg-gradient-to-br from-[#073d2d] via-[#0a4936] to-[#042a1f] p-6 sm:p-8">
            <div
              className="pattern-islamic pointer-events-none absolute inset-0 -z-10 opacity-[0.08]"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold-bright/80 to-transparent"
              aria-hidden
            />
            <SiteLogo priority imageClassName="h-14 w-auto rounded-2xl bg-surface/95 p-2 shadow-sm" />
            <div>
              <p className="section-kicker text-gold-bright">Darse Quran Academy</p>
              <p className="mt-3 font-serif text-2xl font-semibold leading-snug text-white sm:text-3xl">
                Come towards Quran, come towards success.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Live online Quran and Islamic studies with qualified teachers.
              </p>
            </div>
            <p className="hidden text-xs text-white/55 md:block">
              Flexible schedules · Female teachers available · Small groups
            </p>
          </aside>

          <div className="p-6 sm:p-8 lg:p-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
