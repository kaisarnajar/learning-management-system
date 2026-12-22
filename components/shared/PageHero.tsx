import type { ReactNode } from "react";

/** Deep-emerald banner used at the top of public pages. */
export function PageHero({
  title,
  description,
  tall = false,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Slightly taller banner for About and Contact. */
  tall?: boolean;
  children?: ReactNode;
}) {
  return (
    <section
      className={`relative isolate overflow-hidden bg-gradient-to-br from-[#073d2d] via-[#0a4936] to-[#042a1f] px-4 ${
        tall ? "py-20 sm:py-24" : "py-16 sm:py-20"
      } sm:px-6 lg:px-8`}
    >
      <div className="pattern-islamic pointer-events-none absolute inset-0 -z-10 opacity-[0.07]" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold-bright/80 to-transparent"
        aria-hidden
      />
      <div className="page-shell px-0">
        <div className="mx-auto max-w-4xl text-center motion-safe:animate-fade-up">
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-white text-balance sm:text-5xl md:text-6xl">
            {title}
          </h1>
          <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-gold-bright" aria-hidden />
          {description ? (
            <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-white/80 sm:text-lg">
              {description}
            </p>
          ) : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}