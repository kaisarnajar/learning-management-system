"use client";

import { useCart } from "@/components/bookstore/CartProvider";

export function CartCount({ className = "bg-primary-solid text-white" }: { className?: string }) {
  const { totalCount } = useCart();

  if (totalCount === 0) return null;

  return (
    <span className={`ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold ${className}`}>
      {totalCount > 99 ? "99+" : totalCount}
    </span>
  );
}

