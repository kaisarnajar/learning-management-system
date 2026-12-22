import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { formatSiteAnnouncementDate, getSiteAnnouncementById } from "@/services/site-announcements";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const announcement = await getSiteAnnouncementById(id);
  if (!announcement) return { title: "Announcement not found" };
  return {
    title: announcement.title,
    description: announcement.body.slice(0, 160),
  };
}

export default async function AnnouncementDetailPage({ params }: PageProps) {
  const { id } = await params;
  const announcement = await getSiteAnnouncementById(id);

  if (!announcement) notFound();

  const meta = [
    announcement.eventDate,
    announcement.location,
    `Posted ${formatSiteAnnouncementDate(announcement.createdAt)}`,
  ].filter(Boolean);

  return (
    <>
      <PageHero title={announcement.title} description={meta.join(" · ")} />

      <div className="bg-background py-10 sm:py-12">
        <div className="page-shell">
          <Link
            href="/announcements"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-gold"
          >
            ← All announcements
          </Link>

          <article className="surface-card mx-auto mt-5 max-w-3xl p-6 sm:p-10">
            <div className="whitespace-pre-wrap text-base leading-relaxed text-foreground">
              {announcement.body}
            </div>

            {announcement.images && announcement.images.length > 0 && (
              <div className="mt-10 space-y-8">
                {announcement.images.map((img) => (
                  <figure key={img.id} className="mx-auto max-w-2xl">
                    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
                      <Image
                        src={img.imagePath}
                        alt={img.caption ?? announcement.title}
                        fill
                        className="object-contain"
                        sizes="(max-width: 768px) 100vw, 768px"
                      />
                    </div>
                    {img.caption && (
                      <figcaption className="mt-3 text-center text-sm text-muted">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </article>
        </div>
      </div>
    </>
  );
}
