import { cache } from "react";
import type { Course as PrismaCourse, CourseStatus, Teacher } from "@prisma/client";
import { isCoursePubliclyVisible, PUBLIC_COURSE_STATUSES } from "@/services/course-status";
import { clampPage, paginationArgs, type PaginatedResult } from "@/utils/pagination";
import { prisma } from "@/utils/prisma";
import { andWhere, buildSearchOr } from "@/utils/text-search";
import { withDbErrorHandling } from "@/utils/db-error";
import { HOMEPAGE_FEATURED_COURSES_MAX } from "@/config/constants/business";

function allCoursesWhere(searchQuery?: string) {
  if (!searchQuery) return undefined;
  return buildSearchOr(
    ["title", "category"],
    [{ relation: "teacher", fields: ["name"] }],
    searchQuery,
  );
}

export { HOMEPAGE_FEATURED_COURSES_MAX };

export type Course = PrismaCourse;
export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export type CourseWithTeacher = Course & {
  teacher: Teacher | null;
};

const courseWithTeacherInclude = { teacher: true } as const;

export { formatPrice } from "@/utils/money";

export async function getPublicCoursesPaginated(
  page: number,
  pageSize: number,
  searchQuery?: string,
  category?: string,
): Promise<PaginatedResult<CourseWithTeacher>> {
  const baseWhere: any = { status: { in: [...PUBLIC_COURSE_STATUSES] } };
  if (category && category !== "All") {
    baseWhere.category = { equals: category, mode: "insensitive" };
  }
  const searchWhere = searchQuery ? buildSearchOr(["title", "description", "category", "level"], [{ relation: "teacher", fields: ["name"] }], searchQuery) : undefined;
  const where = andWhere(baseWhere, searchWhere) || baseWhere;
  const totalCount = await withDbErrorHandling(() => prisma.course.count({ where }), "Database operation failed");
  const safePage = clampPage(page, totalCount, pageSize);
  const items = await withDbErrorHandling(() => prisma.course.findMany({
      where,
      include: courseWithTeacherInclude,
      orderBy: { createdAt: "desc" },
      ...paginationArgs(safePage, pageSize),
    }), "Database operation failed");
  return { items, totalCount };
}

export const getFeaturedHomepageCourses = cache(async (): Promise<CourseWithTeacher[]> => {
  const courses = await withDbErrorHandling(() => prisma.course.findMany({
      where: { featuredOnHomepage: true, status: { in: [...PUBLIC_COURSE_STATUSES] } },
      include: courseWithTeacherInclude,
      orderBy: [{ featuredAt: "desc" }, { updatedAt: "desc" }],
      take: HOMEPAGE_FEATURED_COURSES_MAX,
    }), "Database operation failed");
  return courses;
});

export async function getFeaturedHomepageCourseCount(): Promise<number> {
  const courses = await withDbErrorHandling(() => prisma.course.findMany({
      where: { featuredOnHomepage: true },
      select: { status: true },
    }), "Database operation failed");
  return courses.filter((c) => isCoursePubliclyVisible(c.status)).length;
}

export async function resolveCourseFeaturedUpdate(options: {
  status: CourseStatus;
  requestFeatured: boolean;
  currentlyFeatured: boolean;
  currentFeaturedAt: Date | null;
}): Promise<
  | { featuredOnHomepage: boolean; featuredAt: Date | null }
  | { error: string }
> {
  if (!isCoursePubliclyVisible(options.status) || !options.requestFeatured) {
    return { featuredOnHomepage: false, featuredAt: null };
  }

  if (options.currentlyFeatured) {
    return {
      featuredOnHomepage: true,
      featuredAt: options.currentFeaturedAt ?? new Date(),
    };
  }

  const featuredCount = await getFeaturedHomepageCourseCount();
  if (featuredCount >= HOMEPAGE_FEATURED_COURSES_MAX) {
    return {
      error: `The homepage already has ${HOMEPAGE_FEATURED_COURSES_MAX} featured courses. Remove one before adding another.`,
    };
  }

  return { featuredOnHomepage: true, featuredAt: new Date() };
}

export async function getAllCourses(): Promise<CourseWithTeacher[]> {
  return withDbErrorHandling(() => prisma.course.findMany({
      include: courseWithTeacherInclude,
      orderBy: { createdAt: "desc" },
    }), "Database operation failed");
}

/** Course IDs whose title matches a search query (for models that only store courseId). */
export async function getCourseIdsByTitleSearch(searchQuery: string): Promise<string[]> {
  const courses = await withDbErrorHandling(() => prisma.course.findMany({
      where: { title: { contains: searchQuery, mode: "insensitive" } },
      select: { id: true },
    }), "Database operation failed");
  return courses.map((course) => course.id);
}

export async function getAllCoursesPaginated(
  page: number,
  pageSize: number,
  searchQuery?: string,
): Promise<PaginatedResult<CourseWithTeacher>> {
  const where = allCoursesWhere(searchQuery);
  const totalCount = await withDbErrorHandling(() => prisma.course.count({ where }), "Database operation failed");
  const safePage = clampPage(page, totalCount, pageSize);
  const items = await withDbErrorHandling(() => prisma.course.findMany({
      where,
      include: courseWithTeacherInclude,
      orderBy: { createdAt: "desc" },
      ...paginationArgs(safePage, pageSize),
    }), "Database operation failed");
  return { items, totalCount };
}

export const getCourseById = cache(async (id: string): Promise<CourseWithTeacher | null> => {
  return withDbErrorHandling(() => prisma.course.findUnique({
      where: { id },
      include: courseWithTeacherInclude,
    }), "Database operation failed");
});

export async function getPublicCoursesByTeacherIdPaginated(
  teacherId: string,
  page: number,
  pageSize: number,
): Promise<PaginatedResult<CourseWithTeacher>> {
  const where = { teacherId, status: { in: [...PUBLIC_COURSE_STATUSES] } };
  const totalCount = await withDbErrorHandling(() => prisma.course.count({ where }), "Database operation failed");
  const safePage = clampPage(page, totalCount, pageSize);
  const items = await withDbErrorHandling(() => prisma.course.findMany({
      where,
      include: courseWithTeacherInclude,
      orderBy: { createdAt: "desc" },
      ...paginationArgs(safePage, pageSize),
    }), "Database operation failed");
  return { items, totalCount };
}

export const getPublicCourseById = cache(async (id: string): Promise<CourseWithTeacher | null> => {
  const course = await getCourseById(id);
  if (!course || !isCoursePubliclyVisible(course.status)) return null;
  return course;
});

/**
 * The course page for one viewer: a public course, or an ON_HOLD / COMPLETED
 * course the viewer is enrolled in (linked from "My courses"). Drafts stay hidden.
 */
export const getCourseForViewer = cache(async (id: string, userId?: string): Promise<CourseWithTeacher | null> => {
  const course = await getCourseById(id);
  if (!course || course.status === "DRAFT") return null;
  if (isCoursePubliclyVisible(course.status)) return course;
  if (!userId) return null;
  const enrollment = await withDbErrorHandling(
    () => prisma.enrollment.findFirst({ where: { userId, courseId: id }, select: { id: true } }),
    "Database operation failed",
  );
  return enrollment ? course : null;
});



/** Every publicly listed course with the facts /llms.txt summarizes, newest first. */
export async function listPublicCourseSummaries() {
  return withDbErrorHandling(
    () =>
      prisma.course.findMany({
        where: { status: { in: [...PUBLIC_COURSE_STATUSES] } },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          startDate: true,
          duration: true,
          level: true,
          category: true,
          status: true,
          monthlyFeeInrPaise: true,
          feeFrequency: true,
          teacher: { select: { name: true } },
        },
      }),
    "Database operation failed",
  );
}

/** Publicly listed courses in any of the given categories (case-insensitive; none given: all), newest first. */
export async function listPublicCoursesInCategories(categories: readonly string[], take = 6): Promise<CourseWithTeacher[]> {
  return withDbErrorHandling(
    () =>
      prisma.course.findMany({
        where: {
          status: { in: [...PUBLIC_COURSE_STATUSES] },
          ...(categories.length
            ? { OR: categories.map((category) => ({ category: { equals: category, mode: "insensitive" as const } })) }
            : {}),
        },
        include: courseWithTeacherInclude,
        orderBy: { createdAt: "desc" },
        take,
      }),
    "Database operation failed",
  );
}
