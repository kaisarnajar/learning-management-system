import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { DeleteAccountForm } from "@/components/profile/DeleteAccountForm";
import { getAccountDeletionContext } from "@/services/account-deletion";
import { requireUser } from "@/services/auth-actions";

export const metadata: Metadata = {
  title: "Delete Account",
  robots: { index: false, follow: false },
};

export default async function DeleteAccountPage() {
  const session = await requireUser();
  if (session.user.role !== "USER") redirect("/profile");

  const deletion = await getAccountDeletionContext(session.user.id);
  if (!deletion) redirect("/profile");

  return (
    <div className="space-y-6">
      <Link
        href="/profile"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to profile
      </Link>

      <section className="surface-card p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-destructive-bg p-3 text-destructive-text">
            <TriangleAlert className="h-6 w-6" aria-hidden />
          </div>
          <div>
            <p className="section-kicker">Danger zone</p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-foreground sm:text-3xl">
              Delete your account
            </h1>
            <p className="mt-2 text-sm text-muted">
              This permanently deletes your account. It cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-destructive-text/20 bg-destructive-bg p-5">
          <h2 className="font-serif text-lg font-semibold text-destructive-text">What happens</h2>
          <ul className="mt-3 space-y-2 text-sm text-destructive-text">
            <li>Your name, e-mail, photo, contact details and password are removed, and you are signed out everywhere.</li>
            <li>Applications still waiting for the academy are withdrawn.</li>
            <li>Receipts and fee history are kept without your personal details, because the academy must keep financial records.</li>
            <li>You can register again later with the same e-mail address.</li>
          </ul>
        </div>

        <div className="mt-6">
          <DeleteAccountForm hasPassword={deletion.hasPassword} />
        </div>
      </section>
    </div>
  );
}