import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteAdminCourseAnnouncement } from "@/services/course-announcement-actions";
import { AnnouncementCard } from "@/components/announcements/AnnouncementCard";
import { AnnouncementManageActions } from "@/components/announcements/AnnouncementManageActions";
import { ListSearchForm } from "@/components/shared/ListSearchForm";
import { Pagination } from "@/components/shared/Pagination";
import { requireAdmin } from "@/services/auth-actions";
import { getAnnouncementAuthorName, getCourseWideAnnouncementsForCoursePaginated } from "@/services/announcements";
import { getCourseById } from "@/services/courses";
import { GRID_PAGE_SIZE, clampPage, parsePaginationParams } from "@/utils/pagination";
import { parseSearchQuery } from "@/utils/text-search";
import { ActionToast } from "@/components/shared/ToastProvider";


export default async function AdminCourseAnnouncementsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ posted?: string; saved?: string; deleted?: string; error?: string; page?: string; q?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const q = parseSearchQuery(query.q);
  const course = await getCourseById(id);

  if (!course) notFound();

  const { page: requestedPage, pageSize } = parsePaginationParams(query, {
    pageSize: GRID_PAGE_SIZE,
  });
  const { items: announcements, totalCount } = await getCourseWideAnnouncementsForCoursePaginated(
    course.id,
    requestedPage,
    pageSize,
    q,
  );
  const page = clampPage(requestedPage, totalCount, pageSize);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Post course-wide updates for enrolled students — schedule changes, academy notices, and more.
        </p>
        <Link
          href={`/admin/courses/${course.id}/announcements/new`}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-primary-solid px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-solid-hover"
        >
          New announcement
        </Link>
      </div>

      <ActionToast trigger={query.posted === "1"} paramName="posted" message="Announcement posted successfully. Enrolled students have been notified by email — if they don't see it, ask them to check their Spam/Junk folder." variant="info" />
      <ActionToast trigger={query.saved === "1"} paramName="saved" message="Announcement updated." variant="info" />
      <ActionToast trigger={query.deleted === "1"} paramName="deleted" message="Announcement deleted." variant="info" />
      {query.error === "notfound" && (
        <p className="mt-4 rounded-md bg-destructive-bg px-4 py-3 text-sm text-destructive-text">
          That announcement could not be found.
        </p>
      )}

      <div className="mt-6">
        <ListSearchForm
          action={`/admin/courses/${course.id}/announcements`}
          query={q}
          placeholder="Search by title, body, or author"
          totalCount={q ? totalCount : undefined}
        />
      </div>

      {totalCount === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed border-border bg-surface px-6 py-12 text-center text-sm text-muted">
          {q ? "No announcements match your search." : "No announcements for this course yet."}
        </p>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {announcements.map((announcement) => (
            <li key={announcement.id} className="h-full">
              <AnnouncementCard
                variant="manage"
                category={announcement.category}
                title={announcement.title}
                body={announcement.body}
                authorName={getAnnouncementAuthorName(announcement)}
                createdAt={announcement.createdAt}
                updatedAt={announcement.updatedAt}
                attachmentPath={announcement.attachmentPath}
                attachmentName={announcement.attachmentName}
                actions={
                  <AnnouncementManageActions
                    editHref={`/admin/courses/${course.id}/announcements/${announcement.id}/edit`}
                    deleteAction={deleteAdminCourseAnnouncement.bind(null, course.id, announcement.id)}
                  />
                }
              />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        basePath={`/admin/courses/${course.id}/announcements`}
        params={query}
        page={page}
        totalCount={totalCount}
        pageSize={pageSize}
      />
    </div>
  );
}
