"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AuthNav } from "@/components/auth/AuthNav";
import { SiteLogo } from "@/components/site/SiteLogo";

const contactLink = { href: "/contact", label: "Contact" };

const primaryLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/teachers", label: "Teachers" },
  { href: "/fatwa", label: "Fatwa" },
  { href: "/library", label: "Library" },
  contactLink,
];

const moreLinks = [
  { href: "/bookstore", label: "Bookstore" },
  { href: "/blog", label: "Blog" },
  { href: "/announcements", label: "Announcements" },
];

const navLinks = [
  ...primaryLinks.slice(0, 6),
  ...moreLinks,
  contactLink,
];

function HeaderContent({ pathname }: { pathname: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [hash, setHash] = useState("");
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!moreOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [moreOpen]);

  const isActive = (href: string) => {
    if (href.includes("#")) {
      const [path, fragment] = href.split("#");
      const basePath = path || "/";
      return pathname === basePath && hash === `#${fragment}`;
    }
    if (href === "/") return pathname === "/" && !hash;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const moreActive = moreLinks.some((link) => isActive(link.href));

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-surface/95 shadow-[0_1px_0_rgba(7,61,45,0.03)] backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 shrink-0">
          <SiteLogo priority />
        </div>

        <nav className="hidden min-w-0 flex-1 items-center justify-end gap-1 xl:flex" aria-label="Main navigation">
          {primaryLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-accent-muted text-primary"
                    : "text-foreground/75 hover:bg-accent-muted/60 hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div ref={moreRef} className="relative">
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls="desktop-more-menu"
              onClick={() => setMoreOpen((open) => !open)}
              className={`inline-flex min-h-10 items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                moreActive || moreOpen
                  ? "bg-accent-muted text-primary"
                  : "text-foreground/75 hover:bg-accent-muted/60 hover:text-primary"
              }`}
            >
              More
              <svg
                className={`h-4 w-4 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {moreOpen ? (
              <div
                id="desktop-more-menu"
                className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-surface p-2 shadow-xl"
              >
                {moreLinks.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMoreOpen(false)}
                      className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                        active
                          ? "bg-accent-muted text-primary"
                          : "text-foreground/80 hover:bg-accent-muted/60 hover:text-primary"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="ml-2 shrink-0 border-l border-border pl-3">
            <AuthNav />
          </div>
        </nav>

        <button
          type="button"
          className="ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-accent-muted/60 hover:text-primary xl:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18 18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-menu"
          className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border bg-surface px-4 py-3 shadow-lg xl:hidden"
          aria-label="Mobile navigation"
        >
          <ul className="mx-auto flex max-w-2xl flex-col gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-12 items-center rounded-lg px-4 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-accent-muted text-primary"
                        : "text-foreground/80 hover:bg-accent-muted/50 hover:text-primary"
                    }`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li className="mt-2 border-t border-border pt-3">
              <div className="px-1" role="presentation">
                <AuthNav mobile onLinkClick={() => setMenuOpen(false)} />
              </div>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

export function Header() {
  const pathname = usePathname();
  return <HeaderContent key={pathname} pathname={pathname} />;
}