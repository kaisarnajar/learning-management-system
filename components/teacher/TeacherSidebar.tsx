"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";

const links = [
  { href: "/teacher", label: "My courses", exact: true },
  { href: "/teacher/fatwa", label: "Fatwa Q&A" },
];

export function TeacherSidebar({ teacherName }: { teacherName: string }) {
  const pathname = usePathname();

  return (
    <aside className="relative isolate overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#073d2d] via-[#0a4936] to-[#042a1f] text-white md:sticky md:top-[4.5rem] md:h-[calc(100vh-4.5rem)] md:w-64 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r md:border-r-white/10">
      <div className="pattern-islamic pointer-events-none absolute inset-0 -z-10 opacity-[0.07]" aria-hidden />
      <div className="p-5">
        <p className="font-serif text-xl font-semibold text-white">Teacher portal</p>
        <p className="mt-2 text-sm font-medium text-gold-bright">{teacherName}</p>
        <p className="mt-0.5 text-xs text-white/60">{BRAND_CONFIG.name}</p>
      </div>
      <nav className="flex flex-col gap-1 px-3 pb-4" aria-label="Teacher navigation">
        {links.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-gold-bright text-[#0a4936] font-semibold shadow-sm"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
