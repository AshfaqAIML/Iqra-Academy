import Link from "next/link";

/** Previous / next lesson navigation (RTL: previous points to the start side). */
export function LessonNavigation({
  prev,
  next,
}: {
  prev?: { slug: string; titleUr: string };
  next?: { slug: string; titleUr: string };
}) {
  return (
    <nav
      aria-label="سبق کی گردش"
      className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-stretch sm:justify-between"
    >
      {prev ? (
        <Link
          href={`/read/${prev.slug}`}
          className="flex-1 rounded-lg border border-line bg-surface-raised px-5 py-4 transition-colors hover:border-primary/40"
        >
          <span className="text-sm text-ink-muted">→ پچھلا سبق</span>
          <span className="mt-1 block text-base font-bold text-primary">{prev.titleUr}</span>
        </Link>
      ) : (
        <span className="flex-1" aria-hidden />
      )}
      {next ? (
        <Link
          href={`/read/${next.slug}`}
          className="flex-1 rounded-lg border border-primary/40 bg-primary/5 px-5 py-4 text-end transition-colors hover:bg-primary/10"
        >
          <span className="text-sm text-ink-muted">اگلا سبق ←</span>
          <span className="mt-1 block text-base font-bold text-primary">{next.titleUr}</span>
        </Link>
      ) : (
        <span className="flex-1 rounded-lg border border-dashed border-line px-5 py-4 text-end text-sm text-ink-muted">
          اگلا سبق: تیاری کے مراحل میں
        </span>
      )}
    </nav>
  );
}
