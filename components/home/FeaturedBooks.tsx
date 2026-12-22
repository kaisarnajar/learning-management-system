import Link from "next/link";
import { BookCard } from "@/components/bookstore/BookCard";
import { SplitSectionTitle } from "@/components/site/SplitSectionTitle";
import { getCachedFeaturedHomepageBooks as getFeaturedHomepageBooks } from "@/services/home-content";

export async function FeaturedBooks() {
  const books = await getFeaturedHomepageBooks();

  if (books.length === 0) {
    return null;
  }

  return (
    <section className="bg-background py-14 sm:py-16 lg:py-20">
      <div className="page-shell">
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:items-end">
          <div className="text-center sm:text-left">
            <p className="section-kicker">Bookstore</p>
            <SplitSectionTitle muted="Recommended" accent="Books" className="mt-3" />
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Recommended titles available in the academy bookstore.
            </p>
          </div>
          <Link
            href="/bookstore"
            className="btn-gold-outline inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-6 text-sm"
          >
            Visit the bookstore
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book) => (
            <li key={book.id}>
              <BookCard book={book} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
