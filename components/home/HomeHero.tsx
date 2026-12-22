import Link from "next/link";
import { indoPakArabic } from "@/utils/fonts/indo-pak-arabic";
import { BRAND_CONFIG } from "@/config/brand";

const assurances = [
  "Live online classes",
  "Female teachers available",
  "Children and adults",
];

function CheckIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 text-gold-light" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.25 7.25a1 1 0 0 1-1.4 0L3.3 9.2a1 1 0 1 1 1.4-1.4l3.55 3.54L15.3 5.3a1 1 0 0 1 1.4 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#073d2d] via-[#0a4936] to-[#042a1f] text-white">
      <div className="pattern-islamic pointer-events-none absolute inset-0 -z-20 opacity-[0.08]" aria-hidden />
      <div
        className="pointer-events-none absolute -right-24 top-1/2 -z-10 h-[32rem] w-[32rem] -translate-y-1/2 rounded-full bg-gold-bright/10 blur-[110px]"
        aria-hidden
      />

      <div className="page-shell grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-24 xl:gap-20">
        <div className="min-w-0 max-w-2xl">
          <p className="section-kicker !text-gold-light">Authentic Islamic education</p>
          <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white text-balance sm:text-5xl lg:text-6xl">
            Online Quran classes with <span className="text-gold-light">qualified teachers</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            {BRAND_CONFIG.name} teaches Quran reading, Tajweed, Hifz, Arabic and Islamic studies in
            live online classes on Google Meet. Qualified teachers, including female teachers, guide
            children and adults step by step.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/courses"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold-bright px-7 text-sm font-semibold text-[#073d2d] shadow-lg shadow-black/10 transition-colors hover:bg-gold-light"
            >
              Explore courses
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 bg-white/5 px-7 text-sm font-semibold text-white transition-colors hover:border-white/45 hover:bg-white/10"
            >
              Speak to an advisor
            </Link>
          </div>

          <ul className="mt-8 flex flex-col gap-3 text-sm text-white/75 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-3">
            {assurances.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckIcon />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative min-w-0">
          <div
            className="pointer-events-none absolute -inset-3 -z-10 rounded-t-[7rem] rounded-b-[2rem] border border-gold-bright/20"
            aria-hidden
          />
          <div className="overflow-hidden rounded-[1.75rem] border border-gold-bright/45 bg-[#fffdf8] text-foreground shadow-[0_30px_70px_-28px_rgba(0,0,0,0.55)]">
            <div className="h-1.5 bg-gradient-to-r from-gold-bright/30 via-gold-bright to-gold-bright/30" aria-hidden />
            <div className="p-6 sm:p-8">
              <div className="text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent-muted text-gold">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.7}
                      d="M12 6.25c-2.3-1.7-5.3-1.8-8-.5v13.5c2.7-1.3 5.7-1.2 8 .5m0-13.5c2.3-1.7 5.3-1.8 8-.5v13.5c-2.7-1.3-5.7-1.2-8 .5m0-13.5v13.5"
                    />
                  </svg>
                </span>
                <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-gold">
                  Seek knowledge
                </p>
              </div>

              <p
                lang="ar"
                dir="rtl"
                className={`${indoPakArabic.className} indo-pak-arabic mt-6 text-center text-[1.75rem] leading-[2] text-[#073d2d] sm:text-[2rem]`}
              >
                خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
              </p>

              <div className="my-5 flex items-center justify-center gap-3" aria-hidden>
                <span className="h-px w-12 bg-gold/35" />
                <span className="h-2 w-2 rotate-45 bg-gold" />
                <span className="h-px w-12 bg-gold/35" />
              </div>

              <blockquote className="text-center">
                <p className="font-serif text-lg leading-relaxed text-foreground sm:text-xl">
                  &ldquo;The best among you are those who learn the Quran and teach it.&rdquo;
                </p>
                <footer className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  Sahih al-Bukhari · 5027
                </footer>
              </blockquote>

              <div className="mt-7 rounded-2xl bg-[#073d2d] p-5 text-white sm:flex sm:items-center sm:justify-between sm:gap-5">
                <div>
                  <h2 className="font-serif text-lg font-semibold">Start your journey today</h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/70">
                    Find the right course for your level and routine.
                  </p>
                </div>
                <Link
                  href="/courses"
                  className="mt-4 inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-gold-bright px-5 text-sm font-semibold text-[#073d2d] transition-colors hover:bg-gold-light sm:mt-0"
                >
                  View courses
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}