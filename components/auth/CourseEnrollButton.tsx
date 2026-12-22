"use client";

import type { CourseStatus } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { submitCheckout } from "@/app/actions/checkout";

import { getCourseEnrollmentClosedMessage } from "@/services/course-status";
import {
  AWAITING_ENROLLMENT_FEE,
  canReapplyForEnrollment,
  PENDING_ENROLLMENT_APPROVAL,
} from "@/services/enrollment-status";
import { PROFILE_COMPLETE_REDIRECT } from "@/utils/profile-format";

type CourseEnrollButtonProps = {
  courseId: string;
  courseStatus: CourseStatus;
  isEnrolled?: boolean;
  enrollmentStatus?: string | null;
  enrollmentId?: string | null;
  profileComplete?: boolean;
  hasPendingEnrollmentPayment?: boolean;
};

export function CourseEnrollButton({
  courseId,
  courseStatus,
  isEnrolled = false,
  enrollmentStatus: enrollmentStatusProp = null,
  enrollmentId = null,
  profileComplete = true,
  hasPendingEnrollmentPayment = false,
}: CourseEnrollButtonProps) {
  // A rejected request behaves like no enrollment: the student may apply again.
  const enrollmentStatus =
    enrollmentStatusProp && canReapplyForEnrollment(enrollmentStatusProp) ? null : enrollmentStatusProp;
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const enrollmentClosedMessage = getCourseEnrollmentClosedMessage(courseStatus);
  const enrollmentPayHref = `/profile/courses/${courseId}/enrollment-pay`;

  if (enrollmentStatus === "completed" && enrollmentId) {
    return (
      <div className="mt-4">
        <Link
          href="/profile/courses"
          className="flex min-h-11 w-full items-center justify-center rounded-full border border-primary bg-primary-solid/5 px-4 py-3 text-sm font-medium text-primary"
        >
          Completed — View My Courses
        </Link>
      </div>
    );
  }

  if (isEnrolled) {
    return (
      <div className="mt-4">
        <Link
          href="/profile/courses"
          className="flex min-h-11 w-full items-center justify-center rounded-full border border-primary bg-primary-solid/5 px-4 py-3 text-sm font-medium text-primary"
        >
          Enrolled — View My Courses
        </Link>
      </div>
    );
  }

  if (enrollmentStatus === PENDING_ENROLLMENT_APPROVAL) {
    return (
      <div className="mt-4">
        <Link
          href="/profile/courses"
          className="flex min-h-11 w-full items-center justify-center rounded-full border border-warning-text/30 bg-warning-bg px-4 py-3 text-sm font-medium text-warning-text"
        >
          Awaiting enrollment approval
        </Link>
      </div>
    );
  }

  if (enrollmentStatus === AWAITING_ENROLLMENT_FEE) {
    return (
      <div className="mt-4">
        <Link
          href={hasPendingEnrollmentPayment ? "/profile/payments" : enrollmentPayHref}
          className="flex min-h-11 w-full items-center justify-center rounded-full border border-warning-text/30 bg-warning-bg px-4 py-3 text-sm font-medium text-warning-text"
        >
          {hasPendingEnrollmentPayment ? "Awaiting payment verification" : "Pay enrollment fee"}
        </Link>
      </div>
    );
  }

  if (enrollmentStatus) {
    return (
      <div className="mt-4">
        <Link
          href="/profile/courses"
          className="flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground"
        >
          View enrollment status
        </Link>
      </div>
    );
  }

  if (enrollmentClosedMessage && !isEnrolled && !enrollmentStatus) {
    return (
      <div className="mt-4">
        <p
          className="rounded-lg border border-warning-text/20 bg-warning-bg px-3 py-2.5 text-center text-sm text-warning-text"
          role="status"
        >
          {enrollmentClosedMessage}
        </p>
      </div>
    );
  }

  async function handleEnroll() {
    setError("");
    setLoading(true);


    try {
      const data = await submitCheckout(courseId);

      if (data.status === 401) {
        router.push(`/login?callbackUrl=${encodeURIComponent(`/courses`)}`);
        return;
      }

      if (data.status === 403 && data.profileIncomplete) {
        window.location.href = data.redirectUrl ?? PROFILE_COMPLETE_REDIRECT;
        return;
      }

      if (data.status === 400 && data.alreadyEnrolled) {
        const redirectUrl = (data as { redirectUrl?: string }).redirectUrl;
        if (redirectUrl) {
          window.location.href = redirectUrl;
          return;
        }
        setError(data.error || "You already have an enrollment request for this course.");
        setLoading(false);
        return;
      }

      if (data.error) {
        setError(data.error || "Could not submit enrollment request.");
        setLoading(false);
        return;
      }

      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }

      setError("Unexpected response. Please try again.");
      setLoading(false);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  if (!session?.user) {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent("/courses")}`}
        className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full bg-primary-solid px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-solid-hover"
      >
        Sign in to request enrollment
      </Link>
    );
  }

  if (!profileComplete) {
    return (
      <Link
        href={PROFILE_COMPLETE_REDIRECT}
        className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border border-warning-text/30 bg-warning-bg px-4 py-3 text-sm font-medium text-warning-text transition-colors hover:bg-warning-bg"
      >
        Complete profile to enroll
      </Link>
    );
  }

  if (!session?.user?.emailVerified) {
    return (
      <Link
        href="/profile"
        className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border border-warning-text/30 bg-warning-bg px-4 py-3 text-sm font-medium text-warning-text transition-colors hover:bg-warning-bg"
      >
        Verify your email to enroll
      </Link>
    );
  }

  return (
    <div className="mt-4">
      {error && (
        <p className="mb-2 text-center text-xs text-destructive-text" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleEnroll}
        disabled={loading}
        className="flex min-h-11 w-full items-center justify-center rounded-full bg-primary-solid px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-solid-hover disabled:opacity-60"
      >
        {loading ? "Submitting…" : "Request enrollment"}
      </button>
    </div>
  );
}
