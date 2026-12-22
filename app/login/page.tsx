import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Sign In",
  description: `Sign in to ${BRAND_CONFIG.name} to enroll in courses.`,
};

const googleEnabled =
  Boolean(process.env.AUTH_GOOGLE_ID) && Boolean(process.env.AUTH_GOOGLE_SECRET);

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
        <LoginForm googleEnabled={googleEnabled} />
      </Suspense>
    </AuthShell>
  );
}
