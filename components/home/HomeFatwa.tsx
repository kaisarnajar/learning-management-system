import Link from "next/link";
import { FatwaCard } from "@/components/fatwa/FatwaCard";
import { SplitSectionTitle } from "@/components/site/SplitSectionTitle";
import { getCachedFeaturedHomepageFatwas as getFeaturedHomepageFatwas } from "@/services/home-content";

export async function HomeFatwa() {
  const fatwas = await getFeaturedHomepageFatwas();

  return (
    <section className="border-y border-border bg-surface-muted py-14 sm:py-16 lg:py-20">
      <div className="page-shell">
        <div className="mx-auto max-w-3xl text-center">
          <p className="section-kicker">Ask the scholars</p>
          <SplitSectionTitle muted="Fatwa" accent="Section" className="mt-3" />
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            Browse answered questions on Islam, Quran, Hadith, Fiqh, and more—or submit your own question
            and receive an email when our scholars publish a reply.
          </p>
        </div>

        {fatwas.length > 0 && (
          <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {fatwas.map((fatwa) => (
              <li key={fatwa.id}>
                <FatwaCard fatwa={fatwa} />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/fatwa"
            className="btn-gold-solid inline-flex min-h-11 items-center justify-center rounded-full px-7 text-sm"
          >
            Read fatwas
          </Link>
          <Link
            href="/fatwa/ask"
            className="btn-gold-outline inline-flex min-h-11 items-center justify-center rounded-full px-7 text-sm"
          >
            Ask a question
          </Link>
        </div>
      </div>
    </section>
  );
}
