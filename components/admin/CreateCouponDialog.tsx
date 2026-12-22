"use client";

import { useState } from "react";
import { businessDateFromToday } from "@/services/business-time";
import { createDefaultCoupon } from "@/app/admin/coupons/actions";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { useDialog } from "@/components/shared/useDialog";
import { suggestCouponCode } from "@/utils/coupon-code";
import { inputClassName, labelClassName } from "@/utils/form";

type CourseOption = {
  id: string;
  title: string;
};

export function CreateCouponDialog({ courses }: { courses: CourseOption[] }) {
  const { dialogRef, open, close } = useDialog();
  const [error, setError] = useState("");
  const [code, setCode] = useState("");

  function openDialog() {
    setError("");
    setCode(suggestCouponCode());
    open();
  }

  async function action(formData: FormData) {
    setError("");
    const result = await createDefaultCoupon(formData);
    if (result.error) {
      setError(result.error);
    } else {
      close();
    }
  }

  return (
    <>
      <button
        onClick={openDialog}
        className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary-solid px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-solid-hover transition-colors"
      >
        + Create Default Coupon
      </button>

      <dialog
        ref={dialogRef}
        className="backdrop:bg-black/50 backdrop:backdrop-blur-sm fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-md p-6 bg-surface rounded-xl shadow-xl border border-border open:animate-in open:fade-in-90 open:zoom-in-95 m-0 overflow-hidden text-left"
      >
        <h3 className="font-serif text-lg font-semibold text-foreground mb-4">
          Create Default Coupon
        </h3>
        
        <form action={action} className="space-y-4">
          {error && (
            <p className="rounded-lg border border-red-200 bg-destructive-bg px-4 py-3 text-xs text-destructive-text">
              {error}
            </p>
          )}
          
          <div>
            <label htmlFor="default-coupon-code" className={labelClassName}>Code</label>
            <div className="flex gap-2">
              <input
                id="default-coupon-code"
                required
                type="text"
                name="code"
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                maxLength={32}
                className={inputClassName}
                placeholder="e.g. SUMMER50"
              />
              <button
                type="button"
                onClick={() => setCode(suggestCouponCode())}
                className="shrink-0 min-h-10 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-accent-muted/50 transition-colors"
              >
                Generate
              </button>
            </div>
          </div>
          
          <div>
            <label className={labelClassName}>Discount Percentage (%)</label>
            <input
              required
              type="number"
              min="1"
              max="100"
              step="1"
              name="percentage"
              className={inputClassName}
              placeholder="50"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClassName}>Valid From</label>
              <input
                required
                type="date"
                name="validFrom"
                defaultValue={businessDateFromToday()}
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Valid Until</label>
              <input
                required
                type="date"
                name="validUntil"
                defaultValue={businessDateFromToday(30)}
                className={inputClassName}
              />
            </div>
          </div>

          <div>
            <label className={labelClassName}>Course (Optional)</label>
            <select name="courseId" className={inputClassName}>
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClassName}>Gender (Optional)</label>
            <select name="gender" className={inputClassName}>
              <option value="">All Genders</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>

          <div>
            <label className={labelClassName}>Applies to Fee Type</label>
            <select name="applyTo" className={inputClassName} defaultValue="BOTH">
              <option value="BOTH">Both Enrollment & Course Fees</option>
              <option value="ENROLLMENT">Enrollment Fee Only</option>
              <option value="COURSE">Course Fee Only</option>
            </select>
          </div>

          <input type="hidden" name="isActive" value="true" />

          <div className="mt-6 flex justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => close()}
              className="min-h-10 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent-muted/50 transition-colors"
            >
              Cancel
            </button>
            <SubmitButton className="min-h-10 rounded-md bg-primary-solid px-4 py-2 text-sm font-semibold text-white hover:bg-primary-solid-hover transition-colors">
              Create Coupon
            </SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
