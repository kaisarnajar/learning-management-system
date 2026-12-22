import Link from "next/link";
import { SplitSectionTitle } from "@/components/site/SplitSectionTitle";
import { CoursePricingDisplay } from "@/components/courses/CoursePricingDisplay";
import { CourseDurationDisplay } from "@/components/courses/CourseDurationDisplay";
import { CourseTeacherInfo } from "@/components/courses/CourseTeacherInfo";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import type { CourseWithTeacher } from "@/services/courses";

type FeaturedCoursesProps = {
  courses: CourseWithTeacher[];
};

export function FeaturedCourses({ courses }: FeaturedCoursesProps) {
  return (
    <section className="bg-surface py-14 sm:py-16 lg:py-20">
      <div className="page-shell">
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:items-end">
          <div className="text-center sm:text-left">
            <p className="section-kicker">Learn with us</p>
            <SplitSectionTitle muted="Our" accent="Courses" className="mt-3" />
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Explore our core curriculum designed for deep understanding and spiritual growth.
            </p>
          </div>
          <Link
            href="/courses"
            className="btn-gold-outline inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-6 text-sm"
          >
            View all courses
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const detailHref = `/courses/${course.id}`;
            return (
              <li key={course.id} className="surface-card overflow-hidden">
                <Link
                  href={detailHref}
                  className="block"
                >
                  <CourseThumbnail category={course.category} size="lg" />
                </Link>
                <div className="p-5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-gold">
                    {course.category}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-foreground">
                    <Link href={detailHref} className="transition-colors hover:text-gold">
                      {course.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{course.description}</p>
                  <CourseTeacherInfo teacher={course.teacher} compact />
                  <p className="mt-4 text-sm text-muted">Starts: {course.startDate}</p>
                  <CourseDurationDisplay duration={course.duration} className="mt-1" />
                  <CoursePricingDisplay course={course} className="mt-2" compact />
                  <Link
                    href={detailHref}
                    className="btn-gold-outline mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg text-sm"
                  >
                    Course Details
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        {courses.length === 0 && (
          <p className="mt-8 text-center text-muted">New courses will be announced soon.</p>
        )}

      </div>
    </section>
  );
}
