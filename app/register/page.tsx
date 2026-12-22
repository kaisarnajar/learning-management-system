import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Register",
  description: `Create an account at ${BRAND_CONFIG.name}.`,
};

const googleEnabled =
  Boolean(process.env.AUTH_GOOGLE_ID) && Boolean(process.env.AUTH_GOOGLE_SECRET);

export default function RegisterPage() {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
        <RegisterForm googleEnabled={googleEnabled} />
      </Suspense>
    </AuthShell>
  );
}
