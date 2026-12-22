import Link from "next/link";
import { SiteAnnouncementCard } from "@/components/announcements/SiteAnnouncementCard";
import { SplitSectionTitle } from "@/components/site/SplitSectionTitle";
import { BRAND_CONFIG } from "@/config/brand";
import { getCachedHomepageSiteAnnouncements as getHomepageSiteAnnouncements } from "@/services/home-content";
import { HOMEPAGE_FEATURED_ANNOUNCEMENTS_MAX } from "@/services/site-announcements";

export async function HomeAnnouncements() {
  const announcements = await getHomepageSiteAnnouncements(HOMEPAGE_FEATURED_ANNOUNCEMENTS_MAX);

  if (announcements.length === 0) {
    return null;
  }

  return (
    <section className="pattern-islamic py-14 sm:py-16 lg:py-20">
      <div className="page-shell">
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:items-end">
          <div className="text-center sm:text-left">
            <p className="section-kicker">Stay informed</p>
            <SplitSectionTitle muted="Academy" accent="Announcements" className="mt-3" />
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Events, visits, and important updates from {BRAND_CONFIG.name}.
            </p>
          </div>
          <Link
            href="/announcements"
            className="btn-gold-outline inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-6 text-sm"
          >
            View all announcements
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {announcements.map((announcement) => (
            <li key={announcement.id}>
              <SiteAnnouncementCard announcement={announcement} compact />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
