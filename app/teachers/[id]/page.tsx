import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { MarkdownText } from "@/components/shared/MarkdownText";
import { Pagination } from "@/components/shared/Pagination";
import { getPublicCoursesByTeacherIdPaginated } from "@/services/courses";
import { GRID_PAGE_SIZE, clampPage, parsePaginationParams } from "@/utils/pagination";
import { getPublishedTeacherById } from "@/services/teachers";
import { BRAND_CONFIG } from "@/config/brand";
import { JsonLd } from "@/components/site/JsonLd";
import { getBreadcrumbSchema, getTeacherSchema, toMetaDescription } from "@/services/seo-schema";

type TeacherPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({ params }: TeacherPageProps): Promise<Metadata> {
  const { id } = await params;
  const teacher = await getPublishedTeacherById(id);
  if (!teacher) return { title: "Instructor not found" };
  const title = `${teacher.name} – ${teacher.specialization}`;
  const description = toMetaDescription(
    `${teacher.name} (${teacher.specialization}) teaches live online classes at ${BRAND_CONFIG.name}. ${teacher.bio ?? ""}`,
  );
  return {
    title,
    description,
    alternates: { canonical: `/teachers/${teacher.id}` },
    openGraph: {
      title,
      description,
      url: `/teachers/${teacher.id}`,
      type: "profile",
      images: [{ url: `/og/teacher/${teacher.id}.png`, width: 1200, height: 630, alt: teacher.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`/og/teacher/${teacher.id}.png`] },
  };
}

export default async function TeacherPage({ params, searchParams }: TeacherPageProps) {
  const { id } = await params;
  const queryParams = await searchParams;
  const { page: requestedPage, pageSize } = parsePaginationParams(queryParams, {
    pageSize: GRID_PAGE_SIZE,
  });

  const [teacher, coursesPaginated] = await Promise.all([
    getPublishedTeacherById(id),
    getPublicCoursesByTeacherIdPaginated(id, requestedPage, pageSize),
  ]);
  if (!teacher) notFound();

  const courses = coursesPaginated.items;
  const courseTotalCount = coursesPaginated.totalCount;
  const page = clampPage(requestedPage, courseTotalCount, pageSize);

return (
    <>
      <PageHero title={teacher.name} description={teacher.specialization} />

      <div className="bg-background py-10 sm:py-12">
        <div className="page-shell">
          <JsonLd
            data={[
              getTeacherSchema(teacher),
              getBreadcrumbSchema([
                { name: "Home", url: "/" },
                { name: "Teachers", url: "/teachers" },
                { name: teacher.name, url: `/teachers/${teacher.id}` },
              ]),
            ]}
          />
          <Link
            href="/teachers"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-gold"
          >
            ← All teachers
          </Link>

          <div className="mt-5 grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
            <aside className="surface-card p-6 text-center lg:sticky lg:top-24">
              <div className="flex justify-center">
                {teacher.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={teacher.imageUrl}
                    alt={teacher.name}
                    className="h-32 w-32 rounded-full object-cover ring-2 ring-gold/40 ring-offset-2 ring-offset-surface"
                  />
                ) : (
                  <span
                    className="flex h-32 w-32 items-center justify-center rounded-full bg-primary-solid text-4xl font-bold text-white ring-2 ring-gold/40 ring-offset-2 ring-offset-surface"
                    aria-hidden
                  >
                    {teacher.initials}
                  </span>
                )}
              </div>
              <p className="section-kicker mt-5">Instructor</p>
              <p className="mt-2 font-serif text-xl font-semibold text-foreground">
                {teacher.specialization}
              </p>
            </aside>

            <div className="min-w-0 space-y-6">
              <section className="surface-card p-6 sm:p-8">
                <p className="section-kicker">About the teacher</p>
                <MarkdownText content={teacher.bio} className="mt-4" />
              </section>

              {courseTotalCount > 0 && (
                <section className="surface-card p-6 sm:p-8">
                  <p className="section-kicker">Classes</p>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-foreground">
                    Courses taught
                  </h2>
                  <ul className="mt-5 divide-y divide-border">
                    {courses.map((course) => (
                      <li
                        key={course.id}
                        className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-serif text-lg font-semibold text-foreground">
                            {course.title}
                          </p>
                          <p className="mt-0.5 text-sm text-muted">{course.category}</p>
                        </div>
                        <Link
                          href={`/courses/${course.id}`}
                          className="btn-gold-solid inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-6 text-sm"
                        >
                          View course
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <Pagination
                    basePath={`/teachers/${id}`}
                    params={queryParams}
                    page={page}
                    totalCount={courseTotalCount}
                    pageSize={pageSize}
                  />
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}