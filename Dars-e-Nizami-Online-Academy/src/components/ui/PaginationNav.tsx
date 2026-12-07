import { Link } from "@/i18n/navigation";

/**
 * Prev/next pagination for searchParams-driven server pages — every link is
 * a plain <Link>, so paging works without JavaScript. The href is built by
 * the caller so all other query parameters are preserved.
 */
export function PaginationNav({
  current,
  total,
  hrefFor,
  pageOfLabel,
  ariaLabel,
  nextLabel,
  previousLabel,
}: {
  current: number;
  total: number;
  hrefFor: (page: number) => string;
  pageOfLabel: string;
  ariaLabel: string;
  nextLabel: string;
  previousLabel: string;
}) {
  if (total <= 1) return null;
  const link = "rounded-md border border-line px-4 py-2 text-sm hover:border-primary/40 hover:text-primary";
  const dead = "rounded-md border border-line/60 px-4 py-2 text-sm text-ink-muted/60";
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-between gap-3" aria-label={ariaLabel}>
      {current > 1 ? (
        <Link href={hrefFor(current - 1)} className={link}>
          {previousLabel}
        </Link>
      ) : (
        <span aria-hidden className={dead}>
          {previousLabel}
        </span>
      )}
      <p className="text-sm text-ink-muted">{pageOfLabel}</p>
      {current < total ? (
        <Link href={hrefFor(current + 1)} className={link}>
          {nextLabel}
        </Link>
      ) : (
        <span aria-hidden className={dead}>
          {nextLabel}
        </span>
      )}
    </nav>
  );
}
