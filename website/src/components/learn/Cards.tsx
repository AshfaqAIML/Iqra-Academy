import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { namePair } from "@/i18n/content";

/**
 * Catalogue cards — purely prop-driven (Prompt 4 §4: no hard-coded curriculum
 * data in frontend components; pages pass database rows). Interface labels
 * come from the dictionaries; interface language never changes the CONTENT
 * language (§4): subject descriptions stay in their original Urdu, while
 * titles follow the recorded English name when one exists.
 */

export function SubjectCard({
  subject,
  bookCount = 0,
  lessonCount = 0,
}: {
  subject: { slug: string; nameUr: string; nameEn: string; descriptionUr: string };
  bookCount?: number;
  lessonCount?: number;
}) {
  const t = useTranslations("common");
  const { primary, secondary } = namePair(useLocale() as "ur" | "en", subject);
  return (
    <Link
      href={`/subjects/${subject.slug}`}
      className="flex h-full flex-col rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
    >
      <h3 className="text-lg font-bold text-primary">{primary}</h3>
      <p className="text-xs text-ink-muted font-latin" dir={secondary === subject.nameEn ? "ltr" : "rtl"}>
        {secondary}
      </p>
      <p className="font-urdu mt-2 flex-1 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
        {subject.descriptionUr}
      </p>
      <p className="mt-3 text-sm text-accent">
        {bookCount > 0 ? t("bookCount", { count: bookCount }) : t("bibliographyPending")}
        {lessonCount > 0 ? ` · ${t("lessonCount", { count: lessonCount })}` : ""}
      </p>
    </Link>
  );
}

export function BookCard({
  book,
}: {
  book: {
    slug: string;
    titleAr: string;
    titleUr: string;
    titleEn?: string | null;
    authorNameUr: string;
    authorNameEn?: string | null;
    descriptionUr: string;
    originalLanguage: string;
    levelLabel?: string | null;
    eraLabel?: string | null;
    verified?: boolean;
  };
}) {
  const t = useTranslations("common");
  const locale = useLocale() as "ur" | "en";
  const title = locale === "en" && book.titleEn ? book.titleEn : book.titleUr;
  const author =
    locale === "en" && book.authorNameEn ? book.authorNameEn : book.authorNameUr;
  const languages: Record<string, string> = {
    ARABIC: t("languages.ARABIC"),
    PERSIAN: t("languages.PERSIAN"),
    URDU: t("languages.URDU"),
  };
  const languageLabel = languages[book.originalLanguage] ?? book.originalLanguage;
  return (
    <Link
      href={`/library/${book.slug}`}
      className="flex h-full flex-col rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
    >
      <p dir="rtl" lang="ar" className="font-arabic text-xl text-primary">
        {book.titleAr}
      </p>
      <p className="mt-1 text-base font-bold">{title}</p>
      <p className="mt-0.5 text-sm text-ink-muted">{author}</p>
      <p className="font-urdu mt-2 flex-1 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
        {book.descriptionUr}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-surface-alt px-2.5 py-1">{languageLabel}</span>
        {book.levelLabel && (
          <span className="rounded-full bg-surface-alt px-2.5 py-1 font-urdu" dir="rtl" lang="ur">{book.levelLabel}</span>
        )}
        {book.eraLabel && (
          <span className="rounded-full bg-surface-alt px-2.5 py-1 font-urdu" dir="rtl" lang="ur">{book.eraLabel}</span>
        )}
        {book.verified && (
          <span className="rounded-full bg-success/10 px-2.5 py-1 text-success">{t("verifiedBadge")}</span>
        )}
      </div>
    </Link>
  );
}
