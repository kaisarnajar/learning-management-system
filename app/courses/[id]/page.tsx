import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseEnrollButton } from "@/components/auth/CourseEnrollButton";
import { CoursePricingDisplay } from "@/components/courses/CoursePricingDisplay";
import { CourseDurationDisplay } from "@/components/courses/CourseDurationDisplay";
import { CourseTeacherInfo } from "@/components/courses/CourseTeacherInfo";
import { PageHero } from "@/components/shared/PageHero";
import { auth } from "@/services/auth";
import { CourseStatusBadge } from "@/components/courses/CourseStatusBadge";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { CourseShareButton } from "@/components/courses/CourseShareButton";
import { getCourseLevelClass } from "@/services/course-display";
import { getCourseForViewer } from "@/services/courses";
import { isCoursePubliclyVisible } from "@/services/course-status";
import { getUserCourseEnrollmentMap } from "@/services/enrollments";
import { isApprovedEnrollment } from "@/services/status-compat";
import { hasPendingEnrollmentFeeSubmission } from "@/services/monthly-payments";
import { isUserProfileComplete } from "@/services/profile";

import { BRAND_CONFIG } from "@/config/brand";
import { JsonLd } from "@/components/site/JsonLd";
import { getCourseSchema, getBreadcrumbSchema, toMetaDescription } from "@/services/seo-schema";
import { CourseKeyFacts } from "@/components/courses/CourseKeyFacts";

type CoursePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { id } = await params;
  const session = await auth();
  const course = await getCourseForViewer(id, session?.user?.id);
  if (!course) return { title: "Course not found" };
  const hidden = !isCoursePubliclyVisible(course.status);

  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const courseUrl = `${baseUrl}/courses/${course.id}`;
  const description = toMetaDescription(
    `${course.title}: live online ${course.category} course on Google Meet. ${course.level} level, ${course.duration}, starts ${course.startDate}. ${course.description}`,
  );
  const title = `${course.title} – Online ${course.category} Course`;

  return {
    title,
    description: description,
    alternates: {
      canonical: courseUrl,
    },
    ...(hidden ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: `${title} | ${BRAND_CONFIG.name}`,
      description: description,
      url: courseUrl,
      siteName: BRAND_CONFIG.name,
      type: "website",
      images: [{ url: `/og/course/${course.id}.png`, width: 1200, height: 630, alt: course.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description,
      images: [`/og/course/${course.id}.png`],
    },
  };
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const { id } = await params;
  const session = await auth();
  const course = await getCourseForViewer(id, session?.user?.id);
  if (!course) notFound();

  const enrollmentMap = session?.user?.id
    ? await getUserCourseEnrollmentMap(session.user.id)
    : new Map();
  const enrollment = enrollmentMap.get(course.id);
  const profileComplete = session?.user?.id
    ? await isUserProfileComplete(session.user.id)
    : true;
  const hasPendingEnrollmentPayment =
    session?.user?.id && enrollment
      ? await hasPendingEnrollmentFeeSubmission(session.user.id, course.id)
      : false;
  const levelClass = getCourseLevelClass(course.level);

  const courseSchema = getCourseSchema({
    id: course.id,
    title: course.title,
    description: course.description,
    category: course.category,
    level: course.level,
    duration: course.duration,
    priceInrPaise: course.priceInrPaise,
    monthlyFeeInrPaise: course.monthlyFeeInrPaise,
    feeFrequency: course.feeFrequency,
    status: course.status,
    teacherName: course.teacher?.name,
    teacherId: course.teacher?.id,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Courses", url: "/courses" },
    { name: course.title, url: `/courses/${course.id}` },
  ]);

return (
    <>
      <PageHero
        title={course.title}
        description={`${course.category} · ${course.level} · Starts ${course.startDate}`}
      />

      <div className="bg-background py-10 sm:py-12">
        <div className="page-shell">
          <JsonLd data={[courseSchema, breadcrumbSchema]} />
          <Link
            href="/courses"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-gold"
          >
            ← All courses
          </Link>

          <div className="mt-5 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <article className="min-w-0">
              <CourseThumbnail category={course.category} size="lg" className="rounded-2xl" />

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                    {course.category}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${levelClass}`}>
                    {course.level}
                  </span>
                  <CourseStatusBadge status={course.status} />
                </div>
                <CourseShareButton courseTitle={course.title} />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
                <span>Starts: {course.startDate}</span>
                <CourseDurationDisplay duration={course.duration} />
              </div>

              <CourseKeyFacts course={course} />

              <section className="surface-card mt-6 p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-semibold text-foreground">
                  About this course
                </h2>
                <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-muted">
                  {course.description}
                </p>
              </section>

              <section className="surface-card mt-6 p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-semibold text-foreground">
                  Your teacher
                </h2>
                <div className="mt-4">
                  <CourseTeacherInfo teacher={course.teacher} />
                </div>
              </section>
            </article>

            <aside className="surface-card h-fit p-6 lg:sticky lg:top-24">
              <p className="section-kicker">Course enrollment</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-foreground">
                Fees and enrollment
              </h2>
              <CoursePricingDisplay course={course} className="mt-4" />
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Fees are set by the academy for each course. Paid courses require an enrollment fee
                before access is granted; monthly fees are paid from your profile after enrollment
                is active.
              </p>
              <div className="mt-6">
                <CourseEnrollButton
                  courseId={course.id}
                  courseStatus={course.status}
                  isEnrolled={enrollment ? isApprovedEnrollment(enrollment) : false}
                  enrollmentStatus={enrollment?.status ?? null}
                  enrollmentId={enrollment?.id ?? null}
                  profileComplete={profileComplete}
                  hasPendingEnrollmentPayment={hasPendingEnrollmentPayment}
                />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}