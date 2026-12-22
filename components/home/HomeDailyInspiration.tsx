import {
  type DailyInspirationRecord,
  dailyInspirationKindLabel,
} from "@/services/daily-inspiration";
import { indoPakArabic } from "@/utils/fonts/indo-pak-arabic";

type HomeDailyInspirationProps = {
  inspiration: DailyInspirationRecord | null;
};

export function HomeDailyInspiration({ inspiration }: HomeDailyInspirationProps) {
  if (!inspiration) return null;

  return (
    <section
      className="relative overflow-hidden border-y border-border bg-surface-muted py-14 sm:py-16"
      aria-labelledby="daily-inspiration-heading"
      data-testid="daily-wisdom"
    >
      <div className="pattern-islamic pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden />
      <div className="page-shell relative">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <h2 id="daily-inspiration-heading" className="section-kicker">
              Daily wisdom
            </h2>
            <p className="mt-3 font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              A moment of reflection
            </p>
          </div>

          <figure className="relative mt-7 overflow-hidden rounded-[1.75rem] border border-gold/25 bg-surface shadow-[var(--card-shadow)]">
            <div
              className="h-1.5 bg-gradient-to-r from-gold/25 via-gold-bright to-gold/25"
              aria-hidden
            />
            <div className="p-6 sm:p-9 lg:p-10">
              <div className="flex justify-center">
                <span className="rounded-full bg-accent-muted px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                  {dailyInspirationKindLabel(inspiration.kind)}
                </span>
              </div>

              <blockquote className="mt-6 text-center">
                <p
                  className={`${indoPakArabic.className} indo-pak-arabic text-[1.65rem] leading-[2.1] text-primary sm:text-3xl lg:text-[2rem]`}
                  dir="rtl"
                  lang="ar"
                >
                  {inspiration.arabicText}
                </p>

                <div className="my-6 flex items-center justify-center gap-3" aria-hidden>
                  <span className="h-px w-12 bg-gold/35" />
                  <span className="h-2 w-2 rotate-45 bg-gold" />
                  <span className="h-px w-12 bg-gold/35" />
                </div>

                <p className="mx-auto max-w-2xl font-serif text-lg leading-relaxed text-foreground text-balance sm:text-xl">
                  &ldquo;{inspiration.englishTranslation}&rdquo;
                </p>
              </blockquote>

              {inspiration.reference ? (
                <figcaption className="mt-5 text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  {inspiration.reference}
                </figcaption>
              ) : null}
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}