"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";
import { CartCount } from "@/components/bookstore/CartCount";
import { useEffect, useRef, useState } from "react";
import {
  User,
  Bell,
  GraduationCap,
  CreditCard,
  ShoppingCart,
  Star,
  Ticket,
} from "lucide-react";

const links = [
  { href: "/profile", label: "Profile", icon: User, exact: true },
  { href: "/profile/notifications", label: "Notifications", icon: Bell },
  { href: "/profile/courses", label: "My Courses", icon: GraduationCap },
  { href: "/profile/payments", label: "Payments", icon: CreditCard },
  { href: "/profile/waiver-requests", label: "Fee Waivers", icon: Ticket },
  { href: "/profile/cart", label: "Cart", icon: ShoppingCart },
  { href: "/profile/reviews", label: "My Reviews", icon: Star },
];

export function ProfileSidebar({ unreadCount = 0 }: { unreadCount?: number }) {
  const pathname = usePathname();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(Math.ceil(scrollLeft + clientWidth) < scrollWidth - 1);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  useEffect(() => {
    if (scrollRef.current && window.innerWidth < 768) {
      const activeTab = scrollRef.current.querySelector('[data-active="true"]') as HTMLElement;
      if (activeTab) {
        const container = scrollRef.current;
        const containerWidth = container.clientWidth;
        const containerLeft = container.getBoundingClientRect().left;
        const tabLeft = activeTab.getBoundingClientRect().left;
        const tabWidth = activeTab.clientWidth;
        
        const scrollDiff = tabLeft - containerLeft;
        const centerOffset = (containerWidth / 2) - (tabWidth / 2);
        const scrollTarget = container.scrollLeft + scrollDiff - centerOffset;
        
        container.scrollTo({
          left: scrollTarget,
          behavior: "smooth"
        });
      }
    }
  }, [pathname]);

  return (
    <div className="w-full shrink-0 md:sticky md:top-[5.5rem] md:w-64 md:overflow-hidden md:rounded-2xl md:border md:border-white/10 md:bg-gradient-to-b md:from-[#073d2d] md:via-[#0a4936] md:to-[#042a1f] md:shadow-[var(--card-shadow)]">
      <div className="hidden p-5 md:block">
        <p className="font-serif text-xl font-semibold text-white">Student Panel</p>
        <p className="mt-0.5 text-xs text-white/60">{BRAND_CONFIG.name}</p>
      </div>

      <div className="relative w-full md:static md:w-auto">
        {canScrollLeft && (
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-12 rounded-l-2xl bg-gradient-to-r from-surface/90 to-transparent md:hidden" />
        )}

        <nav
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex w-full snap-x snap-mandatory items-center gap-1.5 overflow-x-auto rounded-2xl border border-border/40 bg-surface/40 p-2 shadow-sm backdrop-blur-xl md:flex-col md:items-stretch md:gap-1 md:rounded-none md:border-none md:bg-transparent md:px-3 md:pb-4 md:pt-0 md:shadow-none md:backdrop-blur-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Profile sections"
        >
          {links.map((link) => {
            const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                data-active={active}
                aria-current={active ? "page" : undefined}
                className={`group relative flex min-h-11 shrink-0 snap-start items-center rounded-xl px-4 text-sm font-semibold transition-all duration-200 ease-out md:justify-start md:px-3.5 md:font-medium ${
                  active
                    ? "bg-primary-solid text-white shadow-md shadow-primary/25 md:bg-gold-bright md:text-[#0a4936] md:font-semibold md:shadow-sm"
                    : "text-foreground/70 hover:bg-surface-muted-hover hover:text-foreground md:text-white/75 md:hover:bg-white/10 md:hover:text-white"
                }`}
              >
                <Icon className={`mr-2 hidden h-4 w-4 md:block ${active ? "text-white md:text-[#0a4936]" : "text-muted md:text-white/60 md:group-hover:text-white"}`} />
                <span className="whitespace-nowrap">{link.label}</span>

                {link.href === "/profile/notifications" && unreadCount > 0 && (
                  <span
                    className={`ml-2 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-ui-nano font-bold tracking-wide transition-colors ${
                      active
                        ? "bg-white/25 text-white md:bg-[#0a4936]/15 md:text-[#0a4936]"
                        : "bg-primary-solid text-white md:bg-gold-bright md:text-[#0a4936]"
                    }`}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}

                {link.href === "/profile/cart" && (
                  <div className="ml-2">
                    <CartCount className="bg-accent-muted text-primary md:bg-gold-bright md:text-[#0a4936]" />
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {canScrollRight && (
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-12 rounded-r-2xl bg-gradient-to-l from-surface/90 to-transparent md:hidden" />
        )}
      </div>
    </div>
  );
}
