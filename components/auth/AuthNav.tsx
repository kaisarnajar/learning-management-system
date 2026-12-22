"use client";


import { useSession } from "next-auth/react";
import { SignOutButton } from "@/components/auth/SignOutButton";
import Link from "next/link";

export function AuthNav({ mobile = false, onLinkClick }: { mobile?: boolean; onLinkClick?: () => void }) {
  const { data: session, status } = useSession();

  const linkClass = mobile
    ? "flex min-h-12 items-center rounded-lg px-4 text-sm font-semibold text-foreground/80 transition-colors hover:bg-accent-muted/50 hover:text-primary"
    : "whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-accent-muted/60 hover:text-primary";

  if (status === "loading") {
    return (
      <span className={`${linkClass} text-muted`} aria-hidden>
        …
      </span>
    );
  }

  if (session?.user) {
    return (
      <div className={mobile ? "flex flex-col" : "flex items-center gap-0.5"}>
        {session.user.role === "ADMIN" && (
          <Link href="/admin" className={linkClass} onClick={onLinkClick}>
            Admin
          </Link>
        )}
        {session.user.role === "DEVELOPER" && (
          <Link href="/admin" className={linkClass} onClick={onLinkClick}>
            Developer
          </Link>
        )}
        {session.user.role === "TEACHER" && (
          <Link href="/teacher" className={linkClass} onClick={onLinkClick}>
            {mobile ? "Teacher portal" : "Teacher"}
          </Link>
        )}
        <Link href="/profile" className={linkClass} onClick={onLinkClick}>
          {mobile ? "My Profile" : "Profile"}
        </Link>
        <SignOutButton className={`${linkClass} ${mobile ? "w-full text-left" : ""}`}>
          Sign Out
        </SignOutButton>
      </div>
    );
  }

  return (
    <div className={mobile ? "flex flex-col gap-1" : "flex items-center gap-1"}>
      <Link href="/login" className={linkClass} onClick={onLinkClick}>
        Sign In
      </Link>
      <Link
        href="/register"
        className={
          mobile
            ? "flex min-h-12 items-center rounded-lg bg-gold px-4 text-sm font-semibold text-gold-foreground"
            : "inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-gold px-4 text-sm font-semibold text-gold-foreground transition-colors hover:bg-gold-dark"
        }
        onClick={onLinkClick}
      >
        Register
      </Link>
    </div>
  );
}
