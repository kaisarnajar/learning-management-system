"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { SubmitButton } from "@/components/shared/SubmitButton";
import { deleteAccount, type DeleteAccountState } from "@/app/profile/delete-account/actions";
import { ACCOUNT_DELETION_CONFIRMATION } from "@/utils/account-deletion";

const initialState: DeleteAccountState = {};

export function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, formAction, pending] = useActionState(deleteAccount, initialState);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const canSubmit = hasPassword ? password.length > 0 : confirm === ACCOUNT_DELETION_CONFIRMATION;

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <p className="rounded-xl bg-destructive-bg px-4 py-3 text-sm text-destructive-text" role="alert">
          {state.error}
        </p>
      )}

      {hasPassword ? (
        <div>
          <label htmlFor="delete-account-password" className="block text-sm font-medium text-foreground">
            Enter your password to confirm
          </label>
          <input
            id="delete-account-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      ) : (
        <div>
          <label htmlFor="delete-account-confirm" className="block text-sm font-medium text-foreground">
            Type {ACCOUNT_DELETION_CONFIRMATION} to confirm
          </label>
          <input
            id="delete-account-confirm"
            name="confirm"
            type="text"
            autoComplete="off"
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <Link
          href="/profile"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent-muted"
        >
          Cancel
        </Link>
        <SubmitButton
          loadingText="Deleting…"
          disabled={!canSubmit || pending}
          className="min-h-11 flex-1 rounded-full border border-destructive-text/20 bg-destructive-bg px-5 py-2.5 text-sm font-semibold text-destructive-text hover:bg-destructive-bg/80"
        >
          <Trash2 className="mr-2 h-4 w-4" aria-hidden />
          Delete my account
        </SubmitButton>
      </div>
    </form>
  );
}