"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ADMIN_NAV_GROUPS, ADMIN_NAV_LINKS } from "@/services/admin-nav";
import { BRAND_CONFIG } from "@/config/brand";

const allLinks = [
  { href: "/admin", label: "Dashboard", exact: true },
  ...ADMIN_NAV_LINKS.map((link) => ({ ...link, exact: false })),
];

type AdminSidebarProps = {
  /** Heading shown at the top of the sidebar. */
  title?: string;
  /** Developer panel mode: the group holding the current section starts expanded on nested pages too. */
  showDeveloperItems?: boolean;
};

export function AdminSidebar({ title = "Admin Panel", showDeveloperItems = false }: AdminSidebarProps) {
  const pathname = usePathname();

  const activePath = allLinks
    .filter((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const initialExpanded: Record<string, boolean> = {};
    for (const group of ADMIN_NAV_GROUPS) {
      if (group.links.some((link) => link.href === (showDeveloperItems ? activePath : pathname))) {
        initialExpanded[group.title] = true;
      } else {
        initialExpanded[group.title] = false;
      }
    }
    return initialExpanded;
  });

  const toggleGroup = (title: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  return (
    <aside className="relative isolate overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#073d2d] via-[#0a4936] to-[#042a1f] text-white md:sticky md:top-[4.5rem] md:h-[calc(100vh-4.5rem)] md:w-64 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r md:border-r-white/10">
      <div className="pattern-islamic pointer-events-none absolute inset-0 -z-10 opacity-[0.07]" aria-hidden />
      <div className="p-5">
        <p className="font-serif text-xl font-semibold text-white">{title}</p>
        <p className="mt-0.5 text-xs text-white/60">{BRAND_CONFIG.name}</p>
      </div>
      <nav className="flex flex-col gap-1 px-3 pb-6" aria-label={showDeveloperItems ? "Developer navigation" : "Admin navigation"}>
        <Link
          href="/admin"
          aria-current={pathname === "/admin" ? "page" : undefined}
          className={`mb-1 flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium transition-colors ${
            pathname === "/admin"
              ? "bg-gold-bright text-[#0a4936] font-semibold shadow-sm"
              : "text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          Dashboard
        </Link>

        {ADMIN_NAV_GROUPS.map((group) => {
          const isExpanded = expandedGroups[group.title];
          return (
            <div key={group.title} className="mt-2 flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() => toggleGroup(group.title)}
                aria-expanded={isExpanded}
                className="group flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-left text-[0.7rem] font-semibold text-white/55 transition-colors hover:text-gold-bright"
              >
                <span className="uppercase tracking-[0.14em]">{group.title}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className={`h-3 w-3 transition-transform group-hover:text-gold-bright ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              {isExpanded && (
                <div className="ml-3 flex flex-col gap-0.5 border-l border-white/10 pl-2">
                  {group.links.map((link) => {
                    const active = link.href === activePath;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium transition-colors ${
                          active
                            ? "bg-gold-bright text-[#0a4936] font-semibold shadow-sm"
                            : "text-white/75 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
