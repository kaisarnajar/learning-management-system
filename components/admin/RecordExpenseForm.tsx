"use client";
import { SubmitButton } from "@/components/shared/SubmitButton";

import { useActionState, useState } from "react";
import { recordExpense, type RecordExpenseState } from "@/app/admin/record-expense/actions";
import {
  EXPENSE_CATEGORY_OPTIONS,
  EXPENSE_CATEGORY_OTHER,
  EXPENSE_CATEGORY_TEACHER_SALARY,
} from "@/services/expense-categories";
import { formatBusinessDate } from "@/services/business-time";
import { inputClassName, labelClassName } from "@/utils/form";

type RecordExpenseFormProps = {
  teachers: { id: string; name: string }[];
};

const initialState: RecordExpenseState = {};

export function RecordExpenseForm({ teachers }: RecordExpenseFormProps) {
  const [state, formAction, pending] = useActionState(recordExpense, initialState);
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORY_OPTIONS[0].value);
  const isOtherCategory = category === EXPENSE_CATEGORY_OTHER;
  const today = formatBusinessDate(new Date());

  const showTeacherField = category === EXPENSE_CATEGORY_TEACHER_SALARY;

  return (
    <form action={formAction} className="card-elevated space-y-4 p-5 sm:p-6">
      {state.error && (
        <p className="rounded-md bg-destructive-bg px-4 py-3 text-sm text-destructive-text" role="alert">
          {state.error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label htmlFor="expense-category-input" className={labelClassName}>
              Category
            </label>
            <select
              id="expense-category-input"
              name="category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClassName}
            >
              {EXPENSE_CATEGORY_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          {isOtherCategory && (
            <div>
              <label htmlFor="expense-note" className={labelClassName}>
                Specify category <span className="text-destructive-text">*</span>
              </label>
              <input
                id="expense-note"
                name="note"
                type="text"
                required
                maxLength={100}
                placeholder="e.g. Printing, travel"
                className={inputClassName}
              />
            </div>
          )}
        </div>

        {showTeacherField && (
          <div>
            <label htmlFor="expense-teacher-input" className={labelClassName}>
              Teacher
            </label>
            <select
              id="expense-teacher-input"
              name="teacherId"
              required
              defaultValue=""
              className={inputClassName}
            >
              <option value="" disabled>
                Select teacher
              </option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="expense-amount" className={labelClassName}>
            Amount (₹)
          </label>
          <input
            id="expense-amount"
            name="amountInr"
            type="number"
            min="1"
            step="0.01"
            required
            placeholder="5000"
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="expense-paid-at" className={labelClassName}>
            Payment date
          </label>
          <input
            id="expense-paid-at"
            name="paidAt"
            type="date"
            required
            defaultValue={today}
            className={inputClassName}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="expense-description" className={labelClassName}>
            Description (optional)
          </label>
          <input
            id="expense-description"
            name="description"
            type="text"
            maxLength={500}
            placeholder="e.g. March salary, domain renewal"
            className={inputClassName}
          />
        </div>
      </div>

      <SubmitButton
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-md bg-primary-solid px-5 py-2 text-sm font-semibold text-white hover:bg-primary-solid-hover disabled:opacity-60"
      >
        {pending ? "Saving…" : "Record expense"}
      </SubmitButton>
    </form>
  );
}
