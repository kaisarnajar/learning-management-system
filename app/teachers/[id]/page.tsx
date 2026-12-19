import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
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
    <Section>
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
      <Link href="/teachers" className="text-sm font-medium text-gold hover:underline">
        ← All teachers
      </Link>
      <div className="mx-auto mt-6 max-w-2xl">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left">
          {teacher.imageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={teacher.imageUrl}
              alt={teacher.name}
              className="h-24 w-24 shrink-0 rounded-xl object-cover ring-2 ring-gold/30"
            />
          ) : (
            <span
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-teal-800 text-2xl font-bold text-white"
              aria-hidden
            >
              {teacher.initials}
            </span>
          )}
          <div className="mt-4 sm:mt-0">
            <PageHeader title={teacher.name} description={teacher.specialization} />
          </div>
        </div>
        <MarkdownText content={teacher.bio} className="mt-8" />

        {courseTotalCount > 0 && (
          <section className="mt-10">
            <h2 className="font-serif text-lg font-semibold text-foreground">Courses</h2>
            <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-surface">
              {courses.map((course) => (
                <li
                  key={course.id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-foreground">{course.title}</p>
                    <p className="mt-0.5 text-sm text-muted">{course.category}</p>
                  </div>
                  <Link
                    href={`/courses/${course.id}`}
                    className="btn-gold-solid inline-flex shrink-0 justify-center px-6 py-2.5 text-sm"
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
    </Section>
  );
}
