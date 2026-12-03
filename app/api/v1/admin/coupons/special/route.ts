import { NextRequest } from "next/server";
import { ADMIN_ROLES, readActionForm, staffServiceAction } from "@/services/api-staff";
import { couponInputFromForm, createSpecialCoupon, revalidateCouponPaths } from "@/services/coupon-admin-actions";

/**
 * Issues a SPECIAL coupon straight to one student, without a waiver request
 * (CreateSpecialCouponDialog). Fields: courseId, applyTo (BOTH | ENROLLMENT |
 * COURSE), userId, validFrom, validUntil (YYYY-MM-DD), percentage, code.
 * BOTH issues two coupons, <code> and <code>-C. The student is e-mailed and notified.
 */
export async function POST(request: NextRequest) {
  return staffServiceAction(
    request,
    ADMIN_ROLES,
    "api/v1/admin/coupons/special POST",
    async () => createSpecialCoupon(couponInputFromForm(await readActionForm(request))),
    () => {
      revalidateCouponPaths();
      return { result: { success: true } };
    },
  );
}
