import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";
import { JsonLd } from "@/components/site/JsonLd";
import { PageHero } from "@/components/shared/PageHero";
import { getBreadcrumbSchema } from "@/services/seo-schema";
import { getLibraryItemById } from "@/services/library";
import { isHttpUrl } from "@/utils/http-url";

type LibraryItemPageProps = {
  params: Promise<{ id: string }>;
};

const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");

async function getPublishedItem(id: string) {
  const item = await getLibraryItemById(id);
  return item?.published ? item : null;
}

export async function generateMetadata({ params }: LibraryItemPageProps): Promise<Metadata> {
  const { id } = await params;
  const item = await getPublishedItem(id);
  if (!item) return { title: "Library item not found" };

  const url = `${baseUrl}/library/${item.id}`;
  const description = `${item.title} by ${item.author} — ${item.topic} (${item.level}, ${item.language}) in the ${BRAND_CONFIG.name} digital library.`;

  return {
    title: `${item.title} by ${item.author}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${item.title} | ${BRAND_CONFIG.name} Library`,
      description,
      url,
      siteName: BRAND_CONFIG.name,
      type: "website",
      images: [{ url: BRAND_CONFIG.seo.openGraphImage, alt: item.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description,
      images: [BRAND_CONFIG.seo.openGraphImage],
    },
  };
}

export default async function LibraryItemPage({ params }: LibraryItemPageProps) {
  const { id } = await params;
  const item = await getPublishedItem(id);
  if (!item) notFound();

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Library", url: "/library" },
    { name: item.title, url: `/library/${item.id}` },
  ]);

  return (
    <>
      <PageHero title={item.title} description={`${item.topic} · by ${item.author}`} />

      <div className="bg-background py-10 sm:py-12">
        <div className="page-shell">
          <JsonLd data={[breadcrumbSchema]} />
          <Link
            href="/library"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-gold"
          >
            ← Digital Library
          </Link>

          <article className="mx-auto mt-5 grid max-w-4xl gap-6 md:grid-cols-[minmax(0,16rem)_1fr]">
            {item.imagePath && (
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-border bg-accent-muted/30 shadow-sm">
                <Image
                  src={item.imagePath}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 16rem"
                  priority
                />
              </div>
            )}

            <div className={`surface-card p-6 sm:p-8 ${item.imagePath ? "" : "md:col-span-2"}`}>
              <span className="inline-flex rounded-full bg-accent-muted px-3 py-1 text-xs font-semibold text-primary">
                {item.topic}
              </span>
              <p className="mt-3 text-base text-muted">by {item.author}</p>

              <dl className="mt-6 grid max-w-sm grid-cols-2 gap-4">
                <div className="rounded-xl border border-border bg-background/60 p-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Level</dt>
                  <dd className="mt-1 font-serif text-lg font-semibold text-foreground">{item.level}</dd>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Language</dt>
                  <dd className="mt-1 font-serif text-lg font-semibold text-foreground">{item.language}</dd>
                </div>
              </dl>

              {isHttpUrl(item.pdfUrl) ? (
                <Link
                  href={item.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-primary-solid px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-solid-hover"
                >
                  View / download PDF
                </Link>
              ) : (
                <p className="mt-8 rounded-xl border border-dashed border-border bg-background/60 px-4 py-3 text-sm text-muted">
                  The PDF for this item is not available yet.
                </p>
              )}
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
