import { describe, expect, it } from "vitest";
import { suggestCouponCode } from "@/utils/coupon-code";
import { couponSchema } from "@/utils/validations";

describe("suggestCouponCode", () => {
  it("makes codes of unambiguous letters and digits after the prefix", () => {
    for (let i = 0; i < 200; i++) {
      expect(suggestCouponCode()).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
      expect(suggestCouponCode("SPC-")).toMatch(/^SPC-[A-HJ-NP-Z2-9]{6}$/);
    }
  });

  it("makes codes the coupon form accepts", () => {
    const code = suggestCouponCode();
    const parsed = couponSchema.safeParse({ code, percentage: 10, validFrom: "2026-01-01", validUntil: "2026-02-01" });
    expect(parsed.success && parsed.data.code).toBe(code);
  });
});
