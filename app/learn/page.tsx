import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { BRAND_CONFIG } from "@/config/brand";
import { LEARN_PAGES } from "@/content/learn/pages";

export const metadata: Metadata = {
  title: "What You Can Learn: Quran, Tajweed, Hifz, Arabic",
  description:
    "Everything taught at Darse Quran Academy: Noorani Qaida, Quran reading, Tajweed, Hifz, Quranic Arabic and Islamic studies, in live online classes.",
  alternates: { canonical: "/learn" },
  openGraph: { url: "/learn", siteName: BRAND_CONFIG.name, type: "website", images: [BRAND_CONFIG.seo.openGraphImage] },
};

export default function LearnIndexPage() {
  return (
    <>
      <PageHero
        title="What you can learn"
        description="Live online classes in Quran reading, Tajweed, Hifz, Arabic and Islamic studies, for kids and adults."
      />
      <section className="bg-background py-12 sm:py-16">
        <div className="page-shell">
          <ul className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2">
            {LEARN_PAGES.map((page) => (
              <li
                key={page.slug}
                className="surface-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/35 hover:shadow-lg"
              >
                <p className="section-kicker">Learning area</p>
                <h2 className="mt-2 font-serif text-xl font-semibold text-foreground">
                  <Link href={`/learn/${page.slug}`} className="transition-colors hover:text-gold">
                    {page.heading}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{page.description}</p>
                <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                  Read more →
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
