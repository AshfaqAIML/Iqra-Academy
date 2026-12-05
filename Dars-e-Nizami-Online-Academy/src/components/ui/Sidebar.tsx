"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/data/site";

/** Section sidebar — sits on the start side (right in RTL). */
export function Sidebar({
  title,
  items,
}: {
  title: string;
  items: readonly NavItem[];
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={title} className="space-y-1 lg:sticky lg:top-24">
      <p className="mb-2 px-3 text-sm font-bold text-ink-muted">{title}</p>
      {items.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`block rounded-md px-3 py-2 text-base transition-colors ${
              active
                ? "bg-primary/10 font-bold text-primary"
                : "text-ink hover:bg-surface-alt"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
