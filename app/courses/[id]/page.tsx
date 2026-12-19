import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseEnrollButton } from "@/components/auth/CourseEnrollButton";
import { CoursePricingDisplay } from "@/components/courses/CoursePricingDisplay";
import { CourseDurationDisplay } from "@/components/courses/CourseDurationDisplay";
import { CourseTeacherInfo } from "@/components/courses/CourseTeacherInfo";
import { Section } from "@/components/site/Section";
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
      images: [
        {
          url: BRAND_CONFIG.seo.openGraphImage,
          alt: course.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description,
      images: [BRAND_CONFIG.seo.openGraphImage],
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
    <Section>
      <JsonLd data={[courseSchema, breadcrumbSchema]} />
      <Link href="/courses" className="text-sm font-medium text-gold hover:underline">
        ← All courses
      </Link>

      <article className="mx-auto mt-6 max-w-2xl">
        <CourseThumbnail category={course.category} size="lg" className="rounded-lg" />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-gold">
              {course.category}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${levelClass}`}>
              {course.level}
            </span>
            <CourseStatusBadge status={course.status} />
          </div>
          <CourseShareButton courseTitle={course.title} />
        </div>

        <h1 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">{course.title}</h1>
        <p className="mt-2 text-sm text-muted">Starts: {course.startDate}</p>
        <CourseDurationDisplay duration={course.duration} className="mt-1" />

        <CourseKeyFacts course={course} />

        <h2 className="mt-8 text-lg font-semibold text-foreground">About this course</h2>
        <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-muted">{course.description}</p>

        <h2 className="mt-8 text-lg font-semibold text-foreground">Your teacher</h2>
        <CourseTeacherInfo teacher={course.teacher} />

        <div className="mt-6 rounded-lg border border-border bg-background/40 p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-gold">Fees and enrollment</h2>
          <CoursePricingDisplay course={course} className="mt-2" />
          <p className="mt-3 text-xs text-muted">
            Fees are set by the academy for each course. Paid courses require an enrollment fee before
            access is granted; monthly fees are paid from your profile after enrollment is active.
          </p>
        </div>

        <div className="mt-8">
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
      </article>
    </Section>
  );
}
