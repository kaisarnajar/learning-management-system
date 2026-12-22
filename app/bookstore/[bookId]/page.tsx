import type { Metadata } from "next";
import { formatPrice } from "@/utils/money";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { BookStatusBadge } from "@/components/bookstore/BookStatusBadge";
import { AddToCartButton } from "@/components/bookstore/AddToCartButton";
import { getBookById } from "@/services/bookstore";

import { BRAND_CONFIG } from "@/config/brand";
import { JsonLd } from "@/components/site/JsonLd";
import { getBookSchema, getBreadcrumbSchema } from "@/services/seo-schema";

type BookPageProps = {
  params: Promise<{ bookId: string }>;
};

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { bookId } = await params;
  const book = await getBookById(bookId);
  if (!book || !book.published) return { title: "Book not found" };

  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const bookUrl = `${baseUrl}/bookstore/${book.id}`;
  const description = book.description.slice(0, 160);
  const imageUrl = book.imagePath
    ? book.imagePath.startsWith("http")
      ? book.imagePath
      : `${baseUrl}${book.imagePath}`
    : BRAND_CONFIG.seo.openGraphImage;

  return {
    title: book.title,
    description: description,
    alternates: {
      canonical: bookUrl,
    },
    openGraph: {
      title: `${book.title} | ${BRAND_CONFIG.name} Bookstore`,
      description: description,
      url: bookUrl,
      siteName: BRAND_CONFIG.name,
      type: "website",
      images: [
        {
          url: imageUrl,
          alt: book.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: book.title,
      description: description,
      images: [imageUrl],
    },
  };
}

export default async function BookDetailPage({ params }: BookPageProps) {
  const { bookId } = await params;
  const book = await getBookById(bookId);

  // Return 404 if the book doesn't exist or isn't published
  if (!book || !book.published) notFound();

  const bookSchema = getBookSchema({
    id: book.id,
    title: book.title,
    author: book.author,
    description: book.description,
    priceInrPaise: book.priceInrPaise,
    status: book.status,
    imagePath: book.imagePath,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Bookstore", url: "/bookstore" },
    { name: book.title, url: `/bookstore/${book.id}` },
  ]);

  return (
    <>
      <PageHero title={book.title} description={`by ${book.author}`} />

      <div className="bg-background py-10 sm:py-12">
        <div className="page-shell">
          <JsonLd data={[bookSchema, breadcrumbSchema]} />
          <Link
            href="/bookstore"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-gold"
          >
            ← Back to Bookstore
          </Link>

          <article className="surface-card mx-auto mt-5 grid max-w-4xl gap-8 p-6 sm:p-8 md:grid-cols-[minmax(0,18rem)_1fr]">
            {/* Book cover */}
            <div>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-accent-muted/30 shadow-sm">
                {book.imagePath ? (
                  <Image
                    src={book.imagePath}
                    alt={book.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    priority
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-accent-muted to-gold/10 p-6">
                    <svg
                      className="h-16 w-16 text-primary/40"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.2}
                      aria-hidden
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>
                    <p className="text-center text-sm font-medium text-primary/60">{book.title}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 hidden md:block">
                <AddToCartButton
                  bookId={book.id}
                  title={book.title}
                  author={book.author}
                  priceInrPaise={book.priceInrPaise}
                  mrpInrPaise={book.mrpInrPaise}
                  imagePath={book.imagePath}
                  status={book.status}
                />
              </div>
            </div>

            {/* Details */}
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-3">
                <BookStatusBadge status={book.status} />
              </div>

              <div className="flex items-baseline gap-3">
                <span className="font-serif text-4xl font-semibold text-primary">
                  {formatPrice(book.priceInrPaise, { exact: true })}
                </span>
                {book.mrpInrPaise > book.priceInrPaise && (
                  <span className="text-lg text-muted line-through">
                    {formatPrice(book.mrpInrPaise, { exact: true })}
                  </span>
                )}
              </div>

              <div className="mt-8 border-t border-border pt-6">
                <h2 className="section-kicker">Description</h2>
                <div className="mt-3 space-y-4 text-base leading-relaxed text-muted">
                  {book.description.split('\\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="mt-8 md:hidden">
                <AddToCartButton
                  bookId={book.id}
                  title={book.title}
                  author={book.author}
                  priceInrPaise={book.priceInrPaise}
                  mrpInrPaise={book.mrpInrPaise}
                  imagePath={book.imagePath}
                  status={book.status}
                />
              </div>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
