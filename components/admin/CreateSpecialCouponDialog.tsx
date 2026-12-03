"use client";

import { useState } from "react";
import { businessDateFromToday } from "@/services/business-time";
import { createStudentSpecialCoupon } from "@/app/admin/coupons/actions";
import { StudentSearchCombobox } from "@/components/admin/StudentSearchCombobox";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { useDialog } from "@/components/shared/useDialog";
import { inputClassName, labelClassName } from "@/utils/form";

type CourseOption = {
  id: string;
  title: string;
};

// No 0/O or 1/I, so a code read out to a student is not mistyped.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function suggestCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `SPC-${Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("")}`;
}

/**
 * Issues a SPECIAL coupon straight to one student, without a waiver request:
 * course, fee type, student, validity, discount and code. The student is
 * e-mailed and notified (services/coupon-admin-actions.ts createSpecialCoupon).
 */
export function CreateSpecialCouponDialog({ courses }: { courses: CourseOption[] }) {
  const { dialogRef, open, close } = useDialog();
  const [error, setError] = useState("");
  // Remounts the form, so reopening the dialog starts from empty fields.
  const [formKey, setFormKey] = useState(0);
  const [code, setCode] = useState("");
  const [feeType, setFeeType] = useState("BOTH");

  function openDialog() {
    setError("");
    setCode(suggestCode());
    setFeeType("BOTH");
    setFormKey((key) => key + 1);
    open();
  }

  async function action(formData: FormData) {
    setError("");
    const result = await createStudentSpecialCoupon(formData);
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
        className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-light transition-colors"
      >
        + Create Special Coupon
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="create-special-coupon-title"
        className="backdrop:bg-black/50 backdrop:backdrop-blur-sm fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 bg-surface rounded-xl shadow-xl border border-border open:animate-in open:fade-in-90 open:zoom-in-95 m-0 text-left"
      >
        <h3 id="create-special-coupon-title" className="font-serif text-lg font-bold text-foreground mb-1">
          Create Special Coupon
        </h3>
        <p className="mb-4 text-xs text-muted">
          For one student only. They get an email and a notification with the code.
        </p>

        <form key={formKey} action={action} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-destructive-bg px-4 py-3 text-xs text-destructive-text">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="special-coupon-course" className={labelClassName}>Course</label>
            <select id="special-coupon-course" required name="courseId" defaultValue="" className={inputClassName}>
              <option value="" disabled>Choose a course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="special-coupon-fee-type" className={labelClassName}>Fee Type</label>
            <select
              id="special-coupon-fee-type"
              name="applyTo"
              value={feeType}
              onChange={(event) => setFeeType(event.target.value)}
              className={inputClassName}
            >
              <option value="BOTH">Both Enrollment & Course Fees</option>
              <option value="ENROLLMENT">Enrollment Fee Only</option>
              <option value="COURSE">Course Fee Only</option>
            </select>
            <p className="mt-1 text-xs text-muted">
              {feeType === "BOTH"
                ? "Creates two codes: one for the enrollment fee, and the same code ending in -C for one course-fee payment."
                : feeType === "COURSE"
                  ? "Covers one course-fee payment."
                  : "Covers the enrollment fee."}
            </p>
          </div>

          <div>
            <label htmlFor="special-coupon-student" className={labelClassName}>Student</label>
            <StudentSearchCombobox
              id="special-coupon-student"
              name="userId"
              selected={null}
              allowAll={false}
              placeholder="Type a name, email or registration no."
              className={inputClassName}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="special-coupon-from" className={labelClassName}>Valid From</label>
              <input
                id="special-coupon-from"
                required
                type="date"
                name="validFrom"
                defaultValue={businessDateFromToday()}
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="special-coupon-until" className={labelClassName}>Valid Until</label>
              <input
                id="special-coupon-until"
                required
                type="date"
                name="validUntil"
                defaultValue={businessDateFromToday(30)}
                className={inputClassName}
              />
            </div>
          </div>

          <div>
            <label htmlFor="special-coupon-percentage" className={labelClassName}>Discount Percentage (%)</label>
            <input
              id="special-coupon-percentage"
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

          <div>
            <label htmlFor="special-coupon-code" className={labelClassName}>Coupon Code</label>
            <div className="flex gap-2">
              <input
                id="special-coupon-code"
                required
                type="text"
                name="code"
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                maxLength={feeType === "BOTH" ? 30 : 32}
                className={inputClassName}
                placeholder="e.g. SPC-AHMED50"
              />
              <button
                type="button"
                onClick={() => setCode(suggestCode())}
                className="shrink-0 min-h-10 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-accent-muted/50 transition-colors"
              >
                Generate
              </button>
            </div>
            {feeType === "BOTH" && code && (
              <p className="mt-1 text-xs text-muted">Course-fee code: {code}-C</p>
            )}
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => close()}
              className="min-h-10 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent-muted/50 transition-colors"
            >
              Cancel
            </button>
            <SubmitButton className="min-h-10 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-light transition-colors">
              Create Coupon
            </SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
