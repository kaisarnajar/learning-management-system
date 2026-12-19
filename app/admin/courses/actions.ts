"use server";

import { revalidatePath } from "next/cache";
import { notifyIndexNow } from "@/services/indexnow";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/services/auth-actions";
import { deleteUpload } from "@/services/uploads";
import { syncEnrollmentsWithCourseStatusIn } from "@/services/completion-sync";
import { resolveCourseFeaturedUpdate } from "@/services/courses";
import { prisma } from "@/utils/prisma";
import { getDefaultFeesForLevel } from "@/services/course-pricing";
import { createWithUniqueSlug } from "@/utils/slug";
import { getCourseStartDateFromForm } from "@/services/course-start-date";
import { courseSchema } from "@/utils/validations";
import { withDbErrorHandling } from "@/utils/db-error";

import { ActionError, executeServerAction } from "@/utils/action-utils";
import { revalidatePublicContent } from "@/services/public-cache";

function parseCourseForm(formData: FormData) {
  const level = String(formData.get("level") ?? "Beginner");
  const teacherId = String(formData.get("teacherId") ?? "").trim();
  const defaults = getDefaultFeesForLevel(level);
  const featuredOnHomepage = formData.get("featuredOnHomepage") === "on";

  const startDate = getCourseStartDateFromForm(formData);

  const parsed = courseSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    startDate,
    duration: formData.get("duration"),
    level,
    category: formData.get("category"),
    enrollmentFeeInr: formData.get("enrollmentFeeInr") ?? defaults.registrationFeeInr,
    monthlyFeeInr: formData.get("monthlyFeeInr") ?? defaults.monthlyFeeInr,
    feeFrequency: formData.get("feeFrequency") ?? "MONTHLY",
    teacherId,
    status: formData.get("status"),
  });

  if (!parsed.success) return parsed;

  return {
    success: true as const,
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      startDate: parsed.data.startDate,
      duration: parsed.data.duration,
      level: parsed.data.level,
      category: parsed.data.category,
      priceInrPaise: Math.round(parsed.data.enrollmentFeeInr * 100),
      monthlyFeeInrPaise: Math.round(parsed.data.monthlyFeeInr * 100),
      feeFrequency: (parsed.data.feeFrequency ?? "MONTHLY") as import("@prisma/client").FeeFrequency,
      teacherId: parsed.data.teacherId,
      status: parsed.data.status,
      featuredOnHomepage,
    },
  };
}

export async function createCourse(formData: FormData) {
  return executeServerAction(async () => {
    await requireAdmin();
    const parsed = parseCourseForm(formData);

    if (!parsed.success) {
      throw new ActionError(parsed.error.issues[0]?.message ?? "Please check the course details.");
    }

    const { title, featuredOnHomepage, ...courseData } = parsed.data;

    const featured = await resolveCourseFeaturedUpdate({
      status: courseData.status,
      requestFeatured: featuredOnHomepage,
      currentlyFeatured: false,
      currentFeaturedAt: null,
    });

    if ("error" in featured) {
      throw new ActionError(featured.error);
    }

    const created = await createWithUniqueSlug(
      title,
      async (slug) => Boolean(await withDbErrorHandling(() => prisma.course.findUnique({ where: { id: slug } }), "Database operation failed")),
      (id) => withDbErrorHandling(() => prisma.course.create({ data: { id, title, ...courseData, ...featured } }), "Database operation failed"),
    );

    revalidatePath("/");


    revalidatePublicContent();
    revalidatePath("/courses");
    revalidatePath("/admin/courses");
    if (courseData.status !== "DRAFT") notifyIndexNow([`/courses/${created.id}`, "/courses"]);
    redirect("/admin/courses?created=1");
  }, "/admin/courses/new", "creating course");
}

export async function updateCourse(id: string, formData: FormData) {
  return executeServerAction(async () => {
    await requireAdmin();
    const parsed = parseCourseForm(formData);

    if (!parsed.success) {
      throw new ActionError(parsed.error.issues[0]?.message ?? "Please check the course details.");
    }

    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      throw new ActionError("Course not found.");
    }

    const { title, featuredOnHomepage, ...courseData } = parsed.data;

    const featured = await resolveCourseFeaturedUpdate({
      status: courseData.status,
      requestFeatured: featuredOnHomepage,
      currentlyFeatured: existing.featuredOnHomepage,
      currentFeaturedAt: existing.featuredAt,
    });

    if ("error" in featured) {
      throw new ActionError(featured.error);
    }

    const statusChanged = existing.status !== courseData.status;

    if (statusChanged && existing.status === "COMPLETED") {
      // Reopening a completed course moves its uncertified enrollments back to
      // active (certified students stay completed). With certificates already
      // issued that is usually a mistake, so it needs an explicit confirmation.
      const certificates = await prisma.enrollment.count({
        where: { courseId: id, certificateGeneratedAt: { not: null } },
      });
      if (certificates > 0 && formData.get("confirmReopen") !== "on") {
        throw new ActionError(
          `${certificates} certificate${certificates === 1 ? " has" : "s have"} been issued for this completed course. Tick "Reopen this course anyway" to change its status.`,
        );
      }
    }

    // Only a status change moves enrollments between active and completed;
    // editing a title or fee must not touch them. Both writes commit together:
    // a course saved as completed with its students still active would not
    // be repaired by saving again, since the status would no longer change.
    await prisma.$transaction(async (tx) => {
      await tx.course.update({
        where: { id },
        data: { title, ...courseData, ...featured },
      });
      if (statusChanged) {
        await syncEnrollmentsWithCourseStatusIn(tx, id, courseData.status);
      }
    });

    revalidatePath("/");


    revalidatePublicContent();
    revalidatePath("/courses");
    revalidatePath("/admin/courses");
    revalidatePath(`/admin/courses/${id}/edit`);
    revalidatePath(`/admin/courses/${id}/students`);
    revalidatePath("/admin/enrollments");
    revalidatePath("/profile/courses");
    notifyIndexNow([`/courses/${id}`, "/courses"]);
    redirect(`/admin/courses?saved=1`);
  }, `/admin/courses/${id}/edit`, "updating course");
}

export async function deleteCourse(id: string) {
  return executeServerAction(async () => {
    await requireAdmin();

    const course = await withDbErrorHandling(() => prisma.course.findUnique({
        where: { id },
        select: { title: true },
      }), "Database operation failed");

    if (!course) {
      throw new ActionError("Course not found.");
    }

    const [activeStudentCount, submissionCount, paymentRecordCount, attendanceCount, gradeCount, couponCount, waiverRequestCount] =
      await withDbErrorHandling(
        () =>
          Promise.all([
            prisma.enrollment.count({
              where: { courseId: id, statusEnum: { in: ["ACTIVE", "COMPLETED"] } },
            }),
            // Any submission (pending, decided or voided) is payment history and
            // the foreign key restricts the delete, so all of them block it.
            prisma.coursePaymentSubmission.count({ where: { courseId: id } }),
            // Income records only detach (SetNull) when the course goes, so a
            // manual payment would silently lose its course in finance reports.
            prisma.paymentRecord.count({ where: { courseId: id } }),
            prisma.courseAttendance.count({ where: { courseId: id } }),
            prisma.courseGrade.count({ where: { courseId: id } }),
            prisma.coupon.count({ where: { courseId: id } }),
            // Fee-waiver requests are history too; their foreign key restricts the delete.
            prisma.couponRequest.count({ where: { courseId: id } }),
          ]),
        "Database operation failed",
      );

    if (activeStudentCount > 0) {
      throw new ActionError(`This course can't be deleted because ${activeStudentCount} student${activeStudentCount === 1 ? "" : "s"} ${activeStudentCount === 1 ? "is" : "are"} enrolled.`);
    }
    if (submissionCount > 0) {
      throw new ActionError(`This course can't be deleted because it has ${submissionCount} fee payment submission${submissionCount === 1 ? "" : "s"} on record. Set it to Completed or On Hold instead.`);
    }
    if (paymentRecordCount > 0) {
      throw new ActionError(`This course can't be deleted because ${paymentRecordCount} payment record${paymentRecordCount === 1 ? " refers" : "s refer"} to it. Set it to Completed or On Hold instead.`);
    }
    if (attendanceCount > 0 || gradeCount > 0 || couponCount > 0 || waiverRequestCount > 0) {
      throw new ActionError("This course can't be deleted because it still has attendance, grade, coupon or fee-waiver records. Set it to Completed or On Hold instead.");
    }

    // The announcements cascade with the course, so their attachment paths are
    // read first and the files removed only after the database delete commits:
    // a failed delete then never leaves announcements pointing at missing files.
    const attachments = await prisma.courseAnnouncement.findMany({
      where: { courseId: id, attachmentPath: { not: null } },
      select: { attachmentPath: true },
    });

    // Enrollment.courseId restricts the delete, so the remaining inactive,
    // pending and rejected enrollments are removed in the same transaction.
    await withDbErrorHandling(
      () =>
        prisma.$transaction([
          prisma.enrollment.deleteMany({ where: { courseId: id } }),
          prisma.course.delete({ where: { id } }),
        ]),
      "Database operation failed",
    );

    for (const { attachmentPath } of attachments) {
      await deleteUpload("course-announcement-attachment", attachmentPath);
    }

    revalidatePath("/");


    revalidatePublicContent();
    revalidatePath("/courses");
    revalidatePath("/admin/courses");
    notifyIndexNow([`/courses/${id}`, "/courses"]);
    redirect("/admin/courses?deleted=1");
  }, "/admin/courses", "deleting course");
}

