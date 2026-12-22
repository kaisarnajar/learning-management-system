import Image from "next/image";
import Link from "next/link";
import type { LibraryItem } from "@/services/library";
import { isHttpUrl } from "@/utils/http-url";

type LibraryCardProps = {
  item: LibraryItem & { imagePath?: string | null };
};

export function LibraryCard({ item }: LibraryCardProps) {
  return (
    <article className="surface-card flex h-full flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      {item.imagePath && (
        <div className="relative aspect-video w-full overflow-hidden bg-accent-muted/30">
          <Image
            src={item.imagePath}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-4 sm:p-6">
        <span className="w-fit rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-semibold text-primary">
          {item.topic}
        </span>
        <h3 className="mt-3 line-clamp-2 font-serif text-base font-semibold text-foreground sm:text-lg">
          <Link href={`/library/${item.id}`} className="hover:text-primary hover:underline">
            {item.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-muted">by {item.author}</p>
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap gap-2 text-xs text-muted">
            <span className="rounded-lg bg-background px-2.5 py-1">{item.level}</span>
            <span className="rounded-lg bg-background px-2.5 py-1">{item.language}</span>
          </div>
          {isHttpUrl(item.pdfUrl) ? (
            <Link
              href={item.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex min-h-11 w-full items-center justify-center rounded-lg bg-primary-solid px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-solid-hover"
            >
              View PDF
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="mt-4 min-h-11 w-full cursor-not-allowed rounded-full border border-border bg-background px-4 py-3 text-sm font-medium text-muted"
            >
              PDF Coming Soon
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
