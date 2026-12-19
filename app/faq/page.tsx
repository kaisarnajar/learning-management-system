import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { JsonLd } from "@/components/site/JsonLd";
import { BRAND_CONFIG } from "@/config/brand";
import { FAQ_GROUPS } from "@/content/faq/questions";
import { getBreadcrumbSchema, getFaqPageSchema } from "@/services/seo-schema";

export const metadata: Metadata = {
  title: "FAQ: Online Quran Classes, Fees and Enrollment",
  description:
    "Answers about Darse Quran Academy: how live online Quran classes work, female teachers, languages, certificates, fees, payment and how to enroll.",
  alternates: { canonical: "/faq" },
  openGraph: { url: "/faq", siteName: BRAND_CONFIG.name, type: "website", images: [BRAND_CONFIG.seo.openGraphImage] },
};

export default function FaqPage() {
  const all = FAQ_GROUPS.flatMap((group) => group.items);
  return (
    <>
      <JsonLd
        data={[
          getFaqPageSchema(all, "/faq"),
          getBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "FAQ", url: "/faq" },
          ]),
        ]}
      />
      <PageHero title="Frequently asked questions" description="How our online classes, fees and enrollment work." />
      <section className="bg-surface py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {FAQ_GROUPS.map((group) => (
            <section key={group.heading} className="mt-10 first:mt-0">
              <h2 className="font-serif text-2xl font-semibold text-foreground">{group.heading}</h2>
              <div className="mt-4 space-y-3">
                {group.items.map((item) => (
                  <details key={item.question} className="card-elevated rounded-lg p-4">
                    <summary className="cursor-pointer font-semibold text-foreground">
                      <h3 className="inline">{item.question}</h3>
                    </summary>
                    <p className="mt-2 leading-relaxed text-muted">{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <p className="mt-12 text-center text-muted">
            Another question?{" "}
            <Link href="/contact" className="font-medium text-gold hover:underline">
              Contact us
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
