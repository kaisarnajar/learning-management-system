export function ExperienceBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#b78a2a] via-[#d8ae45] to-[#b78a2a] py-10 text-center sm:py-12">
      <div className="pattern-islamic pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
      <div className="page-shell relative">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-center sm:flex-row sm:gap-6">
          <div className="flex items-center justify-center gap-4 motion-safe:animate-fade-up sm:gap-6">
            <span className="hidden h-px w-12 bg-[#073d2d]/35 sm:block" aria-hidden />
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#073d2d]/25 bg-white/15 text-[#073d2d]">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16 2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                />
              </svg>
            </span>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#073d2d] sm:text-4xl md:text-5xl">
              5+ years <span className="font-medium">of experience</span>
            </h2>
            <span className="hidden h-px w-12 bg-[#073d2d]/35 sm:block" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
}