import { LibraryCard } from "@/components/LibraryCard";
import Link from "next/link";
import { SplitSectionTitle } from "@/components/site/SplitSectionTitle";
import { getCachedFeaturedHomepageLibraryItems as getFeaturedHomepageLibraryItems } from "@/services/home-content";

export async function FeaturedResources() {
  const items = await getFeaturedHomepageLibraryItems();

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="border-y border-border bg-surface-muted py-14 sm:py-16 lg:py-20">
      <div className="page-shell">
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:items-end">
          <div className="text-center sm:text-left">
            <p className="section-kicker">Digital library</p>
            <SplitSectionTitle muted="Study" accent="Materials" className="mt-3" />
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Books and study materials from the academy digital library.
            </p>
          </div>
          <Link
            href="/library"
            className="btn-gold-outline inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-6 text-sm"
          >
            Browse the library
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <LibraryCard item={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
