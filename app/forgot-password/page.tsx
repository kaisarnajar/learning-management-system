import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { Suspense } from "react";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Reset Password",
  description: `Request a password reset link for your ${BRAND_CONFIG.name} account.`,
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
        <ForgotPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
