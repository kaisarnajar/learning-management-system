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

        <div className="relative min-w-0 animate-fade-up [animation-delay:150ms]">
          <div
            className="pointer-events-none absolute -inset-3 -z-10 rounded-t-[7rem] rounded-b-[2rem] border border-gold-bright/20"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-10 -top-10 -z-10 h-64 w-64 rounded-full bg-gold-bright/20 blur-3xl animate-glow"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-12 -left-10 -z-10 h-56 w-56 rounded-full bg-[#11634b]/50 blur-3xl animate-glow [animation-delay:1.5s]"
            aria-hidden
          />

          <svg
            className="pointer-events-none absolute -left-6 top-10 -z-10 hidden h-8 w-8 animate-float text-gold-light/60 sm:block"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
          >
            <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" />
          </svg>
          <svg
            className="pointer-events-none absolute -right-5 bottom-14 -z-10 hidden h-5 w-5 animate-float text-gold-light/50 [animation-delay:1.6s] [animation-duration:5s] sm:block"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
          >
            <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" />
          </svg>

          <article className="group relative overflow-hidden rounded-[1.75rem] border border-gold-bright/45 bg-gradient-to-br from-[#0f5a43] via-[#0a4936] to-[#042a1f] text-white shadow-[0_30px_70px_-28px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/5 transition-[border-color,box-shadow] duration-500 hover:border-gold-bright/70 hover:shadow-[0_35px_80px_-25px_rgba(0,0,0,0.75),0_0_50px_-18px_rgba(216,174,69,0.45)]">
            <div className="pattern-islamic pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
            <div
              className="pointer-events-none absolute -top-24 left-1/2 h-52 w-[130%] -translate-x-1/2 rounded-full bg-gold-bright/10 blur-2xl"
              aria-hidden
            />
            <div className="relative h-1.5 overflow-hidden" aria-hidden>
              <div className="h-full w-full bg-[linear-gradient(110deg,rgba(216,174,69,0.25)_20%,#e7c76a_45%,#fff3c4_50%,#e7c76a_55%,rgba(216,174,69,0.25)_80%)] bg-[length:200%_100%] animate-shimmer" />
            </div>

            <div className="relative p-7 sm:p-9">
              <span
                className="pointer-events-none absolute left-5 top-5 h-8 w-8 rounded-tl-xl border-l border-t border-gold-light/25"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute bottom-5 right-5 h-8 w-8 rounded-br-xl border-b border-r border-gold-light/25"
                aria-hidden
              />

              <div className="text-center">
                <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold-light/30 bg-gold-light/10 text-gold-light shadow-[0_0_30px_-8px_rgba(231,199,106,0.7)]">
                  <span
                    className="pointer-events-none absolute -inset-2 rounded-full border border-gold-light/15 animate-soft-pulse"
                    aria-hidden
                  />
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.7}
                      d="M12 6.25c-2.3-1.7-5.3-1.8-8-.5v13.5c2.7-1.3 5.7-1.2 8 .5m0-13.5c2.3-1.7 5.3-1.8 8-.5v13.5c-2.7-1.3-5.7-1.2-8 .5m0-13.5v13.5"
                    />
                  </svg>
                </span>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
                  Seek knowledge
                </p>
              </div>

              <p
                lang="ar"
                dir="rtl"
                className={`${indoPakArabic.className} indo-pak-arabic mt-6 text-center text-[1.75rem] leading-[2] text-[#f6e7bd] sm:text-[2rem]`}
              >
                خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
              </p>

              <div className="my-5 flex items-center justify-center gap-3" aria-hidden>
                <span className="h-px w-12 bg-gold-light/30" />
                <span className="h-2 w-2 rotate-45 bg-gold-light animate-soft-pulse" />
                <span className="h-px w-12 bg-gold-light/30" />
              </div>

              <blockquote className="text-center">
                <p className="font-serif text-lg leading-relaxed text-white/90 sm:text-xl">
                  &ldquo;The best among you are those who learn the Quran and teach it.&rdquo;
                </p>
                <footer className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-gold-light/70">
                  Sahih al-Bukhari · 5027
                </footer>
              </blockquote>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}