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
      <section className="bg-surface py-12 sm:py-16">
        <ul className="mx-auto grid max-w-5xl gap-6 px-4 sm:grid-cols-2 sm:px-6">
          {LEARN_PAGES.map((page) => (
            <li key={page.slug} className="card-elevated rounded-xl p-6">
              <h2 className="font-serif text-xl font-semibold text-foreground">
                <Link href={`/learn/${page.slug}`} className="hover:underline">
                  {page.heading}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{page.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
