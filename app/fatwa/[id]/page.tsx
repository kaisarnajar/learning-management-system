import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { getAnsweredFatwaById } from "@/services/fatwa";
import { sanitizeRichText } from "@/services/rich-text";

import { BRAND_CONFIG } from "@/config/brand";
import { JsonLd } from "@/components/site/JsonLd";
import { getFatwaSchema, getBreadcrumbSchema, toMetaDescription } from "@/services/seo-schema";
import { stripHtml } from "@/utils/html";

type FatwaDetailPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: FatwaDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const fatwa = await getAnsweredFatwaById(id);
  if (!fatwa) return { title: "Question not found" };

  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const fatwaUrl = `${baseUrl}/fatwa/${fatwa.id}`;
  const description = toMetaDescription(stripHtml(fatwa.question));

  return {
    title: fatwa.title,
    description: description,
    alternates: {
      canonical: fatwaUrl,
    },
    openGraph: {
      title: `${fatwa.title} | ${BRAND_CONFIG.name} Fatwa`,
      description: description,
      url: fatwaUrl,
      siteName: BRAND_CONFIG.name,
      type: "article",
      images: [{ url: `/og/fatwa/${fatwa.id}.png`, width: 1200, height: 630, alt: fatwa.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: fatwa.title,
      description: description,
      images: [`/og/fatwa/${fatwa.id}.png`],
    },
  };
}

export default async function FatwaDetailPage({ params }: FatwaDetailPageProps) {
  const { id } = await params;
  const fatwa = await getAnsweredFatwaById(id);
  if (!fatwa || !fatwa.answer) notFound();

  const answeredDate = fatwa.answeredAt
    ? fatwa.answeredAt.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const fatwaSchema = getFatwaSchema({
    id: fatwa.id,
    title: fatwa.title,
    question: fatwa.question,
    answer: fatwa.answer,
    category: fatwa.category,
    askedAt: fatwa.createdAt,
    answeredAt: fatwa.answeredAt,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Fatwa", url: "/fatwa" },
    { name: fatwa.title, url: `/fatwa/${fatwa.id}` },
  ]);

  return (
    <>
      <PageHero title={fatwa.title} description={`Category: ${fatwa.category}`} />

      <div className="bg-background py-10 sm:py-12">
        <div className="page-shell">
          <JsonLd data={[fatwaSchema, breadcrumbSchema]} />
          <Link
            href="/fatwa"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-gold"
          >
            ← Fatwa Section
          </Link>

          <article className="mx-auto mt-5 max-w-3xl space-y-6">
            <section className="surface-card p-6 sm:p-8">
              <p className="section-kicker">Question</p>
              <p className="mt-2 text-xs text-muted">
                {[
                  fatwa.askerName !== "Anonymous" ? `Asked by ${fatwa.askerName}` : null,
                  answeredDate ? `Answered ${answeredDate}` : null
                ].filter(Boolean).join(" · ")}
              </p>
              <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-foreground">{fatwa.question}</p>
            </section>

            <section id="answer" className="surface-card border-l-4 border-l-gold p-6 sm:p-8">
              <p className="section-kicker">Answer</p>
              <div
                className="blog-content mt-4 text-base leading-relaxed text-foreground"
                dangerouslySetInnerHTML={{ __html: sanitizeRichText(fatwa.answer) }}
              />
            </section>

            <p className="text-center">
              <Link
                href="/fatwa/ask"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary-solid px-6 py-3 text-sm font-semibold text-white hover:bg-primary-solid-hover"
              >
                Ask another question
              </Link>
            </p>
          </article>
        </div>
      </div>
    </>
  );
}
