"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthNav } from "@/components/auth/AuthNav";
import { SiteLogo } from "@/components/site/SiteLogo";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/courses", label: "Courses" },
  { href: "/announcements", label: "Announcements" },
  { href: "/blog", label: "Blog" },
  { href: "/teachers", label: "Teachers" },
  { href: "/fatwa", label: "Fatwa" },
  { href: "/library", label: "Library" },
  { href: "/bookstore", label: "Bookstore" },
  { href: "/contact", label: "Contact Us" },
];

function HeaderContent({ pathname }: { pathname: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hash, setHash] = useState("");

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

  const isActive = (href: string) => {
    if (href.includes("#")) {
      const [path, fragment] = href.split("#");
      const basePath = path || "/";
      return pathname === basePath && hash === `#${fragment}`;
    }
    if (href === "/") return pathname === "/" && !hash;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-surface/95 shadow-[0_1px_0_rgba(7,61,45,0.03)] backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 shrink-0">
          <SiteLogo priority />
        </div>

        <nav className="hidden min-w-0 flex-1 items-center justify-end gap-1 xl:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-accent-muted text-primary"
                    : "text-foreground/75 hover:bg-accent-muted/60 hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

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