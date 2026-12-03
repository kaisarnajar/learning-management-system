import { randomInt } from "node:crypto";
import type { Session } from "next-auth";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { Prisma } from "@prisma/client";
import { BRAND_CONFIG } from "@/config/brand";
import { BUSINESS_TIMEZONE } from "@/config/constants/business";
import { recordAudit } from "@/services/audit";
import { couponDayEnd, couponDayStart } from "@/services/coupon-dates";
import { sendFeeWaiverApprovedEmail, sendFeeWaiverRejectedEmail } from "@/services/email";
import { createStudentNotification } from "@/services/notifications";
import { genderWrite } from "@/services/status-compat";
import { BOTH_FEES_COURSE_SUFFIX, resolveWaiverFeeType } from "@/services/waiver-requests";
import { prisma } from "@/utils/prisma";
import { getStudentOption } from "@/services/students";
import { couponRequestApprovalSchema, couponSchema, specialCouponCreateSchema, specialCouponUpdateSchema } from "@/utils/validations";

/**
 * The coupon and fee-waiver lifecycle behind /admin/coupons: creating and
 * editing coupons, deleting (or, once used, deactivating) them, and deciding
 * waiver requests. Callers authorise the admin first and map the typed
 * result to their response.
 */

/** A refused operation: `error` is safe to show; `status` is the HTTP status an API would answer. */
export type CouponActionFailure = { ok: false; error: string; status: 400 | 404 | 409 | 500 };
export type CouponActionResult<T extends object = object> = ({ ok: true } & T) | CouponActionFailure;

const fail = (error: string, status: CouponActionFailure["status"]): CouponActionFailure => ({ ok: false, error, status });

/** The coupon form's raw values (FormData entries, or the API's form fields). */
export type CouponInput = {
  code?: unknown;
  percentage?: unknown;
  validFrom?: unknown;
  validUntil?: unknown;
  courseId?: unknown;
  gender?: unknown;
  isActive: boolean;
  applyTo?: unknown;
  /** The student of a SPECIAL coupon (CreateSpecialCouponDialog); unused by DEFAULT coupons. */
  userId?: unknown;
};

/** The coupon form's fields (the dialogs' FormData, or the staff API's body read as a form). */
export function couponInputFromForm(formData: FormData): CouponInput {
  return {
    code: formData.get("code"),
    percentage: formData.get("percentage"),
    validFrom: formData.get("validFrom"),
    validUntil: formData.get("validUntil"),
    courseId: formData.get("courseId"),
    gender: formData.get("gender"),
    isActive: formData.get("isActive") === "true",
    applyTo: formData.get("applyTo"),
    userId: formData.get("userId"),
  };
}

/** Cache invalidation after a coupon or waiver request changes. */
export function revalidateCouponPaths() {
  revalidatePath("/admin/coupons");
}

/** Cache invalidation after a waiver request (and its coupons) is deleted. */
export function revalidateWaiverDeletionPaths() {
  revalidatePath("/admin/coupons");
  revalidatePath("/admin/coupons/finance");
  revalidatePath("/admin/finance");
  revalidatePath("/profile/waiver-requests");
}

/** The message the admin sees after deleting a coupon: a used one is only deactivated. */
export function couponRemovedMessage(deactivated: boolean) {
  return deactivated
    ? "This coupon has been used, so it was deactivated instead of deleted."
    : "Coupon deleted successfully.";
}

export const WAIVER_REQUEST_DELETED_MESSAGE = "Waiver request deleted.";

const COUPON_CODE_ATTEMPTS = 3;

function isUniqueViolation(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

/** Letters-only prefix from the student's name, so the code is readable but never "undefined". */
function waiverCodePrefix(name: string | null | undefined) {
  const letters = (name ?? "").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
  return letters || "STU";
}

class AlreadyProcessedError extends Error {}

// Calendar days of the academy (services/coupon-dates.ts); the schemas only
// pass real calendar dates, so these are never null here.
function startOfCouponDay(value: string) {
  return couponDayStart(value)!;
}

function endOfCouponDay(value: string) {
  return couponDayEnd(value)!;
}

export async function createCoupon(input: CouponInput): Promise<CouponActionResult> {
  const parsed = couponSchema.safeParse(input);

  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message || "Invalid input.", 400);
  }

  const { code, percentage, validFrom, validUntil, courseId, gender, isActive, applyTo } = parsed.data;

  try {
    await prisma.coupon.create({
      data: {
        code,
        type: "DEFAULT",
        percentage,
        validFrom: startOfCouponDay(validFrom),
        validUntil: endOfCouponDay(validUntil),
        courseId: courseId || null,
        ...genderWrite(gender || null),
        isActive,
        applyToEnrollment: applyTo === "BOTH" || applyTo === "ENROLLMENT",
        applyToCourse: applyTo === "BOTH" || applyTo === "COURSE",
      },
    });
    return { ok: true };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return fail("A coupon with this code already exists.", 409);
    }
    return fail("Failed to create coupon.", 500);
  }
}

export async function editCoupon(couponId: string, input: CouponInput): Promise<CouponActionResult> {
  const existing = await prisma.coupon.findUnique({
    where: { id: couponId },
    select: { type: true },
  });
  if (!existing) return fail("Coupon not found.", 404);

  try {
    // SPECIAL coupons are tied to one student's waiver: only the discount,
    // validity window and active flag may change.
    if (existing.type === "SPECIAL") {
      const parsed = specialCouponUpdateSchema.safeParse({
        percentage: input.percentage,
        validFrom: input.validFrom,
        validUntil: input.validUntil,
        isActive: input.isActive,
      });
      if (!parsed.success) {
        return fail(parsed.error.issues[0]?.message || "Invalid input.", 400);
      }

      const { percentage, validFrom, validUntil, isActive } = parsed.data;
      await prisma.coupon.update({
        where: { id: couponId },
        data: {
          percentage,
          validFrom: startOfCouponDay(validFrom),
          validUntil: endOfCouponDay(validUntil),
          isActive,
        },
      });
    } else {
      const parsed = couponSchema.safeParse(input);
      if (!parsed.success) {
        return fail(parsed.error.issues[0]?.message || "Invalid input.", 400);
      }

      const { code, percentage, validFrom, validUntil, courseId, gender, isActive, applyTo } = parsed.data;
      await prisma.coupon.update({
        where: { id: couponId },
        data: {
          code,
          percentage,
          validFrom: startOfCouponDay(validFrom),
          validUntil: endOfCouponDay(validUntil),
          courseId: courseId || null,
          ...genderWrite(gender || null),
          isActive,
          applyToEnrollment: applyTo === "BOTH" || applyTo === "ENROLLMENT",
          applyToCourse: applyTo === "BOTH" || applyTo === "COURSE",
        },
      });
    }
    return { ok: true };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return fail("A coupon with this code already exists.", 409);
    }
    return fail("Failed to update coupon.", 500);
  }
}

/**
 * A coupon that has ever been applied is part of the financial history: it is
 * deactivated (and audited) instead of deleted. Unused coupons may be deleted.
 */
export async function removeCoupon(actor: Session, couponId: string): Promise<CouponActionResult<{ deactivated: boolean }>> {
  try {
    const coupon = await prisma.coupon.findUnique({
      where: { id: couponId },
      include: { _count: { select: { usages: true, submissions: true, requests: true } } },
    });
    if (!coupon) return fail("Coupon not found.", 404);

    const hasHistory = coupon._count.usages > 0 || coupon._count.submissions > 0;

    await prisma.$transaction(async (tx) => {
      if (hasHistory) {
        await tx.coupon.update({ where: { id: couponId }, data: { isActive: false } });
        await recordAudit(tx, actor, {
          action: "update",
          entity: "Coupon",
          entityId: couponId,
          reason: "Deactivated instead of deleted: coupon has been used",
          before: { code: coupon.code, isActive: coupon.isActive },
          after: { isActive: false },
        });
      } else {
        await tx.coupon.delete({ where: { id: couponId } });
        // A coupon issued straight to a student (createSpecialCoupon) notified them; that notice goes too.
        await tx.studentNotification.deleteMany({ where: { sourceType: "Coupon", sourceId: couponId } });
        await recordAudit(tx, actor, {
          action: "delete",
          entity: "Coupon",
          entityId: couponId,
          before: { code: coupon.code, percentage: coupon.percentage, type: coupon.type },
        });
      }
    });

    return { ok: true, deactivated: hasHistory };
  } catch (error) {
    console.error("Failed to delete coupon:", error);
    return fail("Failed to delete coupon.", 500);
  }
}

type SpecialCouponGrant = { appliesTo: "ENROLLMENT" | "COURSE"; suffix: string };

/** The coupon(s) a waiver for these fees issues: "both fees" is two single-use coupons, the course one named <code>-C. */
function specialCouponGrants(feeType: "ENROLLMENT" | "COURSE" | "BOTH"): SpecialCouponGrant[] {
  return feeType === "BOTH"
    ? [{ appliesTo: "ENROLLMENT", suffix: "" }, { appliesTo: "COURSE", suffix: BOTH_FEES_COURSE_SUFFIX }]
    : [{ appliesTo: feeType, suffix: "" }];
}

/**
 * Tells a student about their new SPECIAL coupon(s): an e-mail (after the
 * response) and a profile notification linking to the fee they cover.
 */
async function notifyStudentOfSpecialCoupons(params: {
  user: { id: string; name: string | null; email: string | null };
  course: { id: string; title: string };
  codes: { code: string; appliesTo: "ENROLLMENT" | "COURSE" }[];
  percentage: number;
  validUntil: Date;
  feeType: "ENROLLMENT" | "COURSE" | "BOTH";
  source: { type: "CouponRequest" | "Coupon"; id: string };
  issuedDirectly: boolean;
}) {
  const { user, course, codes, percentage, validUntil, feeType, source, issuedDirectly } = params;
  const issued = codes.map((c) => ({
    code: c.code,
    appliesTo: c.appliesTo === "ENROLLMENT" ? "Enrollment Fee" : "Course Fee (one payment)",
  }));

  const formattedValidUntil = validUntil.toLocaleDateString("en-IN", {
    timeZone: BUSINESS_TIMEZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const targetPath = feeType === "COURSE"
    ? `/profile/courses/${course.id}/pay`
    : `/profile/courses/${course.id}/enrollment-pay`;
  const actionUrl = `${BRAND_CONFIG.websiteUrl}${targetPath}`;

  if (user.email) {
    const to = user.email;
    after(() => sendFeeWaiverApprovedEmail({
      to,
      studentName: user.name || "Student",
      courseTitle: course.title,
      coupons: issued,
      percentage,
      validUntil: formattedValidUntil,
      actionUrl,
      issuedDirectly,
    }));
  }

  const useCodes = issued.length > 1
    ? `Use coupon ${issued.map((c) => `${c.code} for the ${c.appliesTo.toLowerCase()}`).join(" and ")}`
    : `Use coupon code ${issued[0]?.code}`;

  await createStudentNotification({
    userId: user.id,
    type: "PERSONAL_MESSAGE",
    title: issuedDirectly ? `Special fee discount (${percentage}% OFF)` : `Fee waiver approved (${percentage}% OFF)`,
    body: issuedDirectly
      ? `You have been given a special ${percentage}% discount for "${course.title}". ${useCodes} before ${formattedValidUntil}.`
      : `Your fee waiver request for "${course.title}" was approved. ${useCodes} before ${formattedValidUntil}.`,
    href: targetPath,
    sourceType: source.type,
    sourceId: source.id,
  });
}

/**
 * Issues a SPECIAL coupon straight to one student, without a waiver request:
 * the admin picks the course, fee type, student, validity, discount and code.
 * "Both fees" issues two coupons (<code> and <code>-C), exactly as an
 * approved "both fees" waiver does. The student is e-mailed and notified.
 */
export async function createSpecialCoupon(input: CouponInput): Promise<CouponActionResult> {
  const parsed = specialCouponCreateSchema.safeParse({
    code: input.code,
    percentage: input.percentage,
    validFrom: input.validFrom,
    validUntil: input.validUntil,
    applyTo: input.applyTo,
    courseId: input.courseId,
    userId: input.userId,
  });
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message || "Invalid input.", 400);
  }
  const { code, percentage, validFrom, validUntil, applyTo, courseId, userId } = parsed.data;

  const [student, course] = await Promise.all([
    getStudentOption(userId),
    prisma.course.findUnique({ where: { id: courseId }, select: { id: true, title: true } }),
  ]);
  if (!student) return fail("Student not found.", 404);
  if (!course) return fail("Course not found.", 404);

  const grants = specialCouponGrants(applyTo);
  const fromDate = startOfCouponDay(validFrom);
  const untilDate = endOfCouponDay(validUntil);

  let firstCouponId = "";
  try {
    await prisma.$transaction(async (tx) => {
      for (const grant of grants) {
        const coupon = await tx.coupon.create({
          data: {
            code: `${code}${grant.suffix}`,
            type: "SPECIAL",
            percentage,
            validFrom: fromDate,
            validUntil: untilDate,
            courseId,
            userId,
            isActive: true,
            applyToEnrollment: grant.appliesTo === "ENROLLMENT",
            applyToCourse: grant.appliesTo === "COURSE",
          },
        });
        firstCouponId ||= coupon.id;
      }
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return fail(
        grants.length > 1
          ? `A coupon with code ${code} or ${code}${BOTH_FEES_COURSE_SUFFIX} already exists.`
          : "A coupon with this code already exists.",
        409,
      );
    }
    console.error("Failed to create special coupon:", error);
    return fail("Failed to create coupon.", 500);
  }

  // The coupon exists either way; a failed notification must not report the creation as failed.
  try {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, name: true, email: true } });
    await notifyStudentOfSpecialCoupons({
      user,
      course,
      codes: grants.map((grant) => ({ code: `${code}${grant.suffix}`, appliesTo: grant.appliesTo })),
      percentage,
      validUntil: untilDate,
      feeType: applyTo,
      source: { type: "Coupon", id: firstCouponId },
      issuedDirectly: true,
    });
  } catch (error) {
    console.error("Special coupon created, but notifying the student failed:", error);
  }

  return { ok: true };
}

/**
 * Approves a pending fee-waiver request: issues its SPECIAL coupon(s) (two
 * for a "both fees" waiver, the second named <code>-C), then e-mails and
 * notifies the student.
 */
export async function approveWaiverRequest(
  requestId: string,
  rawPercentage: number,
  rawValidUntil: string,
): Promise<CouponActionResult> {
  const parsed = couponRequestApprovalSchema.safeParse({
    percentage: rawPercentage,
    validUntil: rawValidUntil,
  });
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message || "Invalid input.", 400);
  }
  const { percentage, validUntil } = parsed.data;

  const request = await prisma.couponRequest.findUnique({
    where: { id: requestId },
    include: { user: true, course: true },
  });

  if (!request) return fail("Request not found", 404);
  if (request.status !== "PENDING") return fail("Request already processed", 409);

  try {
    const feeType = resolveWaiverFeeType(request);

    const untilDate = endOfCouponDay(validUntil);

    // A "both fees" waiver is two single-use coupons, one per fee, so using
    // it for the enrollment fee does not spend the course-fee waiver. The
    // course-fee coupon's code is the enrollment one plus "-C", which is how
    // deleting the request finds it (the request links the first coupon).
    const grants = specialCouponGrants(feeType);

    // A code collision aborts the transaction, so each attempt gets a fresh
    // code and a fresh transaction.
    let code = "";
    for (let attempt = 1; ; attempt++) {
      code = `WAIVER-${waiverCodePrefix(request.user.name)}-${randomInt(1000, 10000)}`;
      try {
        await prisma.$transaction(async (tx) => {
          let firstCouponId: string | null = null;
          for (const grant of grants) {
            const coupon = await tx.coupon.create({
              data: {
                code: `${code}${grant.suffix}`,
                type: "SPECIAL",
                percentage,
                validFrom: new Date(),
                validUntil: untilDate,
                courseId: request.courseId,
                userId: request.userId,
                isActive: true,
                applyToEnrollment: grant.appliesTo === "ENROLLMENT",
                applyToCourse: grant.appliesTo === "COURSE",
              },
            });
            firstCouponId ??= coupon.id;
          }

          // Guard against a concurrent decision on the same request.
          const claimed = await tx.couponRequest.updateMany({
            where: { id: requestId, status: "PENDING" },
            data: { status: "APPROVED", couponId: firstCouponId },
          });
          if (claimed.count === 0) {
            throw new AlreadyProcessedError();
          }
        });
        break;
      } catch (error) {
        if (isUniqueViolation(error) && attempt < COUPON_CODE_ATTEMPTS) continue;
        throw error;
      }
    }

    await notifyStudentOfSpecialCoupons({
      user: request.user,
      course: request.course,
      codes: grants.map((grant) => ({ code: `${code}${grant.suffix}`, appliesTo: grant.appliesTo })),
      percentage,
      validUntil: untilDate,
      feeType,
      source: { type: "CouponRequest", id: request.id },
      issuedDirectly: false,
    });

    return { ok: true };
  } catch (error) {
    if (error instanceof AlreadyProcessedError) {
      return fail("Request already processed", 409);
    }
    console.error("Failed to approve coupon request:", error);
    return fail("Failed to approve request.", 500);
  }
}

/** Rejects a pending fee-waiver request, then e-mails and notifies the student. */
export async function rejectWaiverRequest(requestId: string): Promise<CouponActionResult> {
  const request = await prisma.couponRequest.findUnique({
    where: { id: requestId },
    include: { user: true, course: true },
  });

  if (!request) return fail("Request not found", 404);
  if (request.status !== "PENDING") return fail("Request already processed", 409);

  try {
    const claimed = await prisma.couponRequest.updateMany({
      where: { id: requestId, status: "PENDING" },
      data: { status: "REJECTED" },
    });
    if (claimed.count === 0) return fail("Request already processed", 409);

    if (request.user.email) {
      const to = request.user.email;
      after(() => sendFeeWaiverRejectedEmail({
        to,
        studentName: request.user.name || "Student",
        courseTitle: request.course.title,
        courseUrl: `${BRAND_CONFIG.websiteUrl}/profile/courses`,
      }));
    }

    await createStudentNotification({
      userId: request.userId,
      type: "PERSONAL_MESSAGE",
      title: `Fee waiver request update`,
      body: `Your fee waiver request for "${request.course.title}" was not approved at this time.`,
      href: `/profile/waiver-requests`,
      sourceType: "CouponRequest",
      sourceId: request.id,
    });

    return { ok: true };
  } catch (error) {
    console.error("Failed to reject coupon request:", error);
    return fail("Failed to reject request.", 500);
  }
}

/**
 * Deletes a waiver request. If its coupon has been used (usages or fee
 * submissions exist) the request is kept: payment records and submissions are
 * financial history and are never deleted from here.
 */
export async function removeWaiverRequest(actor: Session, requestId: string): Promise<CouponActionResult> {
  const request = await prisma.couponRequest.findUnique({
    where: { id: requestId },
    select: { id: true, couponId: true, userId: true, courseId: true, status: true, reason: true },
  });

  if (!request) return fail("Request not found.", 404);

  // A "both fees" waiver also issued a course-fee coupon, named after the linked one.
  const couponIds = request.couponId ? [request.couponId] : [];
  if (request.couponId) {
    const linked = await prisma.coupon.findUnique({ where: { id: request.couponId }, select: { code: true } });
    const sibling = linked
      ? await prisma.coupon.findFirst({
          where: { code: `${linked.code}${BOTH_FEES_COURSE_SUFFIX}`, type: "SPECIAL", userId: request.userId, courseId: request.courseId },
          select: { id: true },
        })
      : null;
    if (sibling) couponIds.push(sibling.id);
  }

  if (couponIds.length > 0) {
    const [usages, submissions] = await Promise.all([
      prisma.couponUsage.count({ where: { couponId: { in: couponIds } } }),
      prisma.coursePaymentSubmission.count({ where: { couponId: { in: couponIds } } }),
    ]);
    if (usages > 0 || submissions > 0) {
      return fail(
        "This request's coupon has already been used for a payment, so it cannot be deleted. Deactivate the coupon from the Coupons tab instead.",
        409,
      );
    }
  }

  try {
    await prisma.$transaction(async (tx) => {
      if (couponIds.length > 0) {
        // Unused coupons: safe to remove together with the request.
        await tx.coupon.deleteMany({ where: { id: { in: couponIds } } });
      }

      await recordAudit(tx, actor, {
        action: "delete",
        entity: "CouponRequest",
        entityId: requestId,
        before: { status: request.status, couponId: request.couponId, couponIds, userId: request.userId, courseId: request.courseId },
      });

      // Delete student notifications associated with this request
      await tx.studentNotification.deleteMany({
        where: { sourceType: "CouponRequest", sourceId: requestId },
      });

      // Delete the CouponRequest record itself
      await tx.couponRequest.delete({
        where: { id: requestId },
      });
    });

    return { ok: true };
  } catch (error) {
    console.error("Failed to delete coupon request:", error);
    return fail("Failed to delete waiver request.", 500);
  }
}
