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
      <section className="bg-background py-12 sm:py-16">
        <div className="page-shell">
          <div className="mx-auto max-w-3xl">
            {FAQ_GROUPS.map((group) => (
              <section key={group.heading} className="mt-10 first:mt-0">
                <p className="section-kicker">Questions &amp; answers</p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-foreground sm:text-3xl">{group.heading}</h2>
                <div className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <details key={item.question} className="surface-card group p-4 sm:p-5">
                      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold text-foreground">
                        <h3 className="inline">{item.question}</h3>
                        <span className="text-lg text-gold transition-transform group-open:rotate-45" aria-hidden>+</span>
                      </summary>
                      <p className="mt-3 leading-relaxed text-muted">{item.answer}</p>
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
        </div>
      </section>
    </>
  );
}
