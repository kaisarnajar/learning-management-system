"use server";

import { redirect } from "next/navigation";
import { signOut } from "@/services/auth";
import { requireUser } from "@/services/auth-actions";
import { deleteOwnAccount } from "@/services/account-deletion";

export type DeleteAccountState = {
  error?: string;
};

/**
 * Deletes the signed-in student's own account after re-authentication. The
 * service enforces the same rules as the app: password accounts confirm with
 * their password, Google-only accounts type DELETE, and staff accounts are
 * refused. Financial history is kept anonymised.
 */
export async function deleteAccount(
  _prev: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  const session = await requireUser();
  if (session.user.role !== "USER") {
    return { error: "Staff accounts cannot be deleted here. Please contact the academy." };
  }

  const password = formData.get("password");
  const confirm = formData.get("confirm");

  const result = await deleteOwnAccount(session.user.id, {
    password: typeof password === "string" ? password : undefined,
    confirm: typeof confirm === "string" ? confirm : undefined,
  });
  if (!result.ok) return { error: result.error };

  // The account and all its sessions are gone; clear this browser's cookie too.
  await signOut({ redirect: false });
  redirect("/login?deleted=1");
}