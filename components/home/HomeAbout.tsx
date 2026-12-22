import Link from "next/link";
import { BRAND_CONFIG } from "@/config/brand";

export function HomeAbout() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#073d2d] via-[#0a4936] to-[#042a1f] py-16 text-white sm:py-20 lg:py-24">
      <div className="pattern-islamic pointer-events-none absolute inset-0 -z-10 opacity-[0.07]" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold-bright/70 to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold-bright/70 to-transparent"
        aria-hidden
      />

      <div className="page-shell">
        <div className="mx-auto max-w-4xl text-center motion-safe:animate-fade-up">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-bright/10 text-gold-light ring-1 ring-gold-bright/30">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </span>

          <p className="section-kicker mt-6 !text-gold-light">Who we are</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
            About <span className="text-gold-light">us</span>
          </h2>
          <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-gold-bright" aria-hidden />

          <p className="mt-7 text-base leading-relaxed text-white/80 sm:text-lg">
            {BRAND_CONFIG.organizationName} is a non-profit Sunni Islamic media group based in South
            Asia, serving from Jammu and Kashmir to spread the teaching of Islam worldwide through
            sound scholarship and da&apos;wah.
          </p>
          <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
            {BRAND_CONFIG.name} is our online platform for structured Quran and Islamic studies—with
            qualified teachers, classes generally after Isha salah, and structured progress through
            each course.
          </p>

          <div className="mt-8">
            <Link
              href="/about"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-gold-bright px-7 text-sm font-semibold text-[#073d2d] shadow-lg shadow-black/15 transition-colors hover:bg-gold-light"
            >
              Discover our story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}