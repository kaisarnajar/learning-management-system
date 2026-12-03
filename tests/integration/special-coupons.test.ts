import { beforeEach, describe, expect, it, vi } from "vitest";
import { auth } from "@/services/auth";
import { prisma } from "@/utils/prisma";
import { createStudentSpecialCoupon, deleteCoupon } from "@/app/admin/coupons/actions";
import { getApplicableCoupons } from "@/services/coupons";
import { sendFeeWaiverApprovedEmail } from "@/services/email";
import { createCourse, createUser, resetDb, sessionFor, setPaymentSettings, SKIP_WITHOUT_DB } from "../helpers/db";

/** A date in the academy's calendar, `days` from today, as the date inputs send it. */
const dayFromToday = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

/** Lets the e-mails queued with after() run. */
const flushAfter = () => new Promise((resolve) => setTimeout(resolve, 0));

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

async function setup() {
  const admin = await createUser({ email: "admin@example.test", name: "Admin" });
  vi.mocked(auth).mockResolvedValue(sessionFor(admin, "ADMIN") as never);
  await setPaymentSettings({ feeWaiverEnabled: true });
  const student = await createUser({ name: "Aisha Khan" });
  const other = await createUser({ name: "Bilal Ahmed" });
  const course = await createCourse();
  const fields = (overrides: Record<string, string> = {}) => ({
    courseId: course.id,
    applyTo: "COURSE",
    userId: student.id,
    validFrom: dayFromToday(-1),
    validUntil: dayFromToday(30),
    percentage: "40",
    code: "spc-aisha",
    ...overrides,
  });
  return { student, other, course, fields };
}

describe.skipIf(SKIP_WITHOUT_DB)("special coupons created by the admin for one student", () => {
  beforeEach(async () => {
    await resetDb();
    vi.mocked(sendFeeWaiverApprovedEmail).mockClear();
  });

  it("issues a SPECIAL coupon only that student can use, and tells them", async () => {
    const { student, other, course, fields } = await setup();

    expect(await createStudentSpecialCoupon(form(fields()))).toEqual({ success: true });
    await flushAfter();

    const coupon = await prisma.coupon.findUniqueOrThrow({ where: { code: "SPC-AISHA" } });
    expect(coupon).toMatchObject({
      type: "SPECIAL",
      percentage: 40,
      userId: student.id,
      courseId: course.id,
      isActive: true,
      applyToEnrollment: false,
      applyToCourse: true,
    });

    expect((await getApplicableCoupons(student.id, course.id, "course")).map((c) => c.code)).toEqual(["SPC-AISHA"]);
    expect(await getApplicableCoupons(student.id, course.id, "enrollment")).toEqual([]);
    expect(await getApplicableCoupons(other.id, course.id, "course")).toEqual([]);

    expect(sendFeeWaiverApprovedEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: student.email,
      percentage: 40,
      issuedDirectly: true,
      coupons: [{ code: "SPC-AISHA", appliesTo: "Course Fee (one payment)" }],
    }));
    expect(await prisma.studentNotification.count({ where: { userId: student.id, sourceType: "Coupon", sourceId: coupon.id } })).toBe(1);
  });

  it("issues two coupons for both fees, the course one ending in -C", async () => {
    const { student, course, fields } = await setup();

    expect(await createStudentSpecialCoupon(form(fields({ applyTo: "BOTH" })))).toEqual({ success: true });

    const coupons = await prisma.coupon.findMany({ where: { userId: student.id }, orderBy: { code: "asc" } });
    expect(coupons.map((c) => [c.code, c.applyToEnrollment, c.applyToCourse])).toEqual([
      ["SPC-AISHA", true, false],
      ["SPC-AISHA-C", false, true],
    ]);
    expect((await getApplicableCoupons(student.id, course.id, "enrollment")).map((c) => c.code)).toEqual(["SPC-AISHA"]);
    expect((await getApplicableCoupons(student.id, course.id, "course")).map((c) => c.code)).toEqual(["SPC-AISHA-C"]);
  });

  it("refuses a duplicate code, a missing student and an unknown course, creating nothing", async () => {
    const { fields } = await setup();
    await createStudentSpecialCoupon(form(fields()));

    expect(await createStudentSpecialCoupon(form(fields()))).toEqual({ error: "A coupon with this code already exists." });
    expect(await createStudentSpecialCoupon(form(fields({ code: "OTHER1", userId: "" })))).toEqual({ error: "Choose a student." });
    expect(await createStudentSpecialCoupon(form(fields({ code: "OTHER1", userId: "missing" })))).toEqual({ error: "Student not found." });
    expect(await createStudentSpecialCoupon(form(fields({ code: "OTHER1", courseId: "missing" })))).toEqual({ error: "Course not found." });
    expect(await prisma.coupon.count()).toBe(1);
  });

  it("deleting the unused coupon also removes the student's notification", async () => {
    const { student, fields } = await setup();
    await createStudentSpecialCoupon(form(fields()));
    const coupon = await prisma.coupon.findUniqueOrThrow({ where: { code: "SPC-AISHA" } });

    expect(await deleteCoupon(coupon.id)).toEqual({ success: "Coupon deleted successfully." });
    expect(await prisma.studentNotification.count({ where: { userId: student.id } })).toBe(0);
  });
});
