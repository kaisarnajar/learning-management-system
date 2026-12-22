"use client";
import { SubmitButton } from "@/components/shared/SubmitButton";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";


export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-md text-center">
        <h1 className="font-serif text-2xl font-semibold text-foreground sm:text-3xl">Invalid link</h1>
        <p className="mt-2 text-sm text-muted">
          This password reset link is missing or invalid. Request a new one below.
        </p>
        <Link
          href="/forgot-password"
          className="mt-6 inline-block font-medium text-primary hover:underline"
        >
          Request reset link
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not reset your password.");
        return;
      }

      router.push("/login?reset=1");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="text-center font-serif text-2xl font-semibold text-foreground sm:text-3xl">
        Choose new password
      </h1>
      <p className="mt-2 text-center text-sm text-muted">Enter a new password for your account.</p>

      {error && (
        <p className="mt-4 rounded-md bg-destructive-bg px-4 py-3 text-center text-sm text-destructive-text" role="alert">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4"
      >
        <div>
          <label htmlFor="password" className="field-label">
            New password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="field-label">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="field-input"
          />
        </div>

        <SubmitButton isSubmitting={loading}
          type="submit"
          disabled={loading}
          className="min-h-11 w-full rounded-full bg-primary-solid px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-solid-hover disabled:opacity-60"
        >
          {loading ? "Saving…" : "Reset password"}
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
