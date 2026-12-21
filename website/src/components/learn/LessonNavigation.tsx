import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/** Previous / next lesson navigation (the arrow follows the reading direction). */
export function LessonNavigation({
  prev,
  next,
}: {
  prev?: { slug: string; titleUr: string };
  next?: { slug: string; titleUr: string };
}) {
  const t = useTranslations("reader");
  return (
    <nav
      aria-label={t("lessonNavAria")}
      className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-stretch sm:justify-between"
    >
      {prev ? (
        <Link
          href={`/read/${prev.slug}`}
          className="flex-1 rounded-lg border border-line bg-surface-raised px-5 py-4 transition-colors hover:border-primary/40"
        >
          <span className="text-sm text-ink-muted">
            <span aria-hidden className="ltr:hidden">→</span>
            <span aria-hidden className="rtl:hidden">←</span> {t("previousLesson")}
          </span>
          <span className="mt-1 block text-base font-bold text-primary font-urdu" dir="rtl" lang="ur">
            {prev.titleUr}
          </span>
        </Link>
      ) : (
        <span className="flex-1" aria-hidden />
      )}
      {next ? (
        <Link
          href={`/read/${next.slug}`}
          className="flex-1 rounded-lg border border-primary/40 bg-primary/5 px-5 py-4 text-end transition-colors hover:bg-primary/10"
        >
          <span className="text-sm text-ink-muted">
            {t("nextLesson")}{" "}
            <span aria-hidden className="ltr:hidden">←</span>
            <span aria-hidden className="rtl:hidden">→</span>
          </span>
          <span className="mt-1 block text-base font-bold text-primary font-urdu" dir="rtl" lang="ur">
            {next.titleUr}
          </span>
        </Link>
      ) : (
        <span className="flex-1 rounded-lg border border-dashed border-line px-5 py-4 text-end text-sm text-ink-muted">
          {t("nextLessonPending")}
        </span>
      )}
    </nav>
  );
}
