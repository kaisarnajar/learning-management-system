import Link from "next/link";
import { CourseEnrollButton } from "@/components/auth/CourseEnrollButton";
import { CoursePricingDisplay } from "@/components/courses/CoursePricingDisplay";
import { CourseDurationDisplay } from "@/components/courses/CourseDurationDisplay";
import { CourseTeacherInfo } from "@/components/courses/CourseTeacherInfo";
import { CourseStatusBadge } from "@/components/courses/CourseStatusBadge";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { getCourseLevelClass } from "@/services/course-display";
import type { CourseWithTeacher } from "@/services/courses";

type CourseCardProps = {
  course: CourseWithTeacher;
  isEnrolled?: boolean;
  enrollmentStatus?: string | null;
  enrollmentId?: string | null;
  profileComplete?: boolean;
  hasPendingEnrollmentPayment?: boolean;
};

export function CourseCard({
  course,
  isEnrolled = false,
  enrollmentStatus = null,
  enrollmentId = null,
  profileComplete = true,
  hasPendingEnrollmentPayment = false,
}: CourseCardProps) {
  const levelClass = getCourseLevelClass(course.level);
  const detailHref = `/courses/${course.id}`;

  return (
    <article className="surface-card flex h-full flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      <Link
        href={detailHref}
        className="block"
      >
        <CourseThumbnail category={course.category} size="md" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-gold">
              {course.category}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${levelClass}`}>
              {course.level}
            </span>
            <CourseStatusBadge status={course.status} />
          </div>
          <h3 className="font-serif text-xl font-semibold leading-snug text-foreground">
            <Link href={detailHref} className="transition-colors hover:text-gold">
              {course.title}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{course.description}</p>
          <CourseTeacherInfo teacher={course.teacher} />
        </div>
        <div className="mt-auto pt-4">
        <p className="mt-4 text-sm text-muted">Starts: {course.startDate}</p>
        <CourseDurationDisplay duration={course.duration} className="mt-1" />
        <CoursePricingDisplay course={course} className="mt-2" />
        <Link
          href={detailHref}
          className="btn-gold-outline mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg text-sm"
        >
          Course Details
        </Link>
          <CourseEnrollButton
            courseId={course.id}
            courseStatus={course.status}
            isEnrolled={isEnrolled}
            enrollmentStatus={enrollmentStatus}
            enrollmentId={enrollmentId}
            profileComplete={profileComplete}
            hasPendingEnrollmentPayment={hasPendingEnrollmentPayment}
          />
        </div>
      </div>
    </article>
  );
}
