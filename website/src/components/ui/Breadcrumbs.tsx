"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export interface Crumb {
  label: string;
  href?: string;
}

/** Breadcrumb trail — the separator follows the reading direction
 *  (RTL: ‹ pointing back, LTR: › pointing forward); home first, current
 *  page last. Fully locale-aware links (§3). */
export function Breadcrumbs({ items }: { items: readonly Crumb[] }) {
  const t = useTranslations("navigation");
  return (
    <nav aria-label={t("breadcrumbs")} className="mb-4">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-ink-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link href={item.href} className="hover:text-primary hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={last ? "text-ink" : ""}>
                  {item.label}
                </span>
              )}
              {!last && (
                <>
                  <span aria-hidden className="text-ink-muted/60 rtl:inline ltr:hidden">‹</span>
                  <span aria-hidden className="text-ink-muted/60 ltr:inline rtl:hidden">›</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
