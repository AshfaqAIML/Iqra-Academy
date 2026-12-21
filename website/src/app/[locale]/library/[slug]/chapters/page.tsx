import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getBook, staticParams } from "@/server/queries/catalog";
import { Link } from "@/i18n/navigation";
import { pickTitle, type AppLocale } from "@/i18n/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const { bookSlugs } = await staticParams();
  return bookSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const [t, book] = await Promise.all([getTranslations({ locale, namespace: "library" }), getBook(slug)]);
  return { title: book ? `${pickTitle(locale, book)} — ${t("chapterListTitle")}` : t("chapterListTitle") };
}

/** Urdu/Arabic script test — chapter titles stay in their recorded language. */
const isUrdu = (s: string) => /[؀-ۿ]/.test(s);

export default async function ChaptersPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const book = await getBook(slug);
  if (!book) notFound();

  const [t, tNav] = await Promise.all([
    getTranslations({ locale, namespace: "library" }),
    getTranslations({ locale, namespace: "navigation" }),
  ]);

  const totalPublished = book.lessons.length;
  const bookTitle = pickTitle(locale, book);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNav("items.home"), href: "/" },
          { label: tNav("items.library"), href: "/library" },
          { label: bookTitle, href: `/library/${book.slug}` },
          { label: t("breadcrumbChapters") },
        ]}
      />

      <header className="mb-6">
        <h1 className={`text-3xl font-bold text-primary ${isUrdu(bookTitle) ? "font-urdu" : "font-latin"}`}>
          {bookTitle} — {t("chapterListTitle")}
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          {t("chaptersSummary", { chapters: book.chapters.length, lessons: totalPublished })}
        </p>
        <p className="mt-2 text-sm leading-7 text-ink-muted">{t("chaptersNote")}</p>
      </header>

      <ol className="space-y-4">
        {book.chapters.map((c) => {
          const chapterLessons = book.lessons.filter((l) => l.chapterId === c.id);
          const chapterTitle = pickTitle(locale, c);
          return (
            <li key={c.id} className="rounded-lg border border-line bg-surface-raised px-6 py-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  className={`text-lg font-bold text-primary ${isUrdu(chapterTitle) ? "font-urdu" : "font-latin"}`}
                  dir={isUrdu(chapterTitle) ? "rtl" : undefined}
                  lang={isUrdu(chapterTitle) ? "ur" : undefined}
                >
                  <span className="me-2 inline-grid size-8 place-items-center rounded-full bg-accent/10 text-sm text-accent">
                    {c.orderIndex}
                  </span>
                  {chapterTitle}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">
                    {t("proposedDivision")}
                  </span>
                  <span className="text-sm tabular-nums text-ink-muted">
                    {t("publishedCount", { count: chapterLessons.length })}
                  </span>
                </div>
              </div>

              {chapterLessons.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {chapterLessons.map((l, i) => (
                    <li
                      key={l.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-surface-alt/60 px-4 py-3"
                    >
                      <Link
                        href={`/read/${l.uniqueLessonCode}`}
                        className="text-base font-bold text-accent hover:underline"
                      >
                        <span aria-hidden className="rtl:hidden">→</span>
                        <span aria-hidden className="ltr:hidden">←</span>{" "}
                        {t("lessonOrdinal", { number: i + 1 })}:{" "}
                        <span className="font-urdu" dir="rtl" lang="ur">
                          {l.titleUr}
                        </span>
                      </Link>
                      <span className="text-sm text-ink-muted">
                        {t("minutes", { minutes: l.estimatedDurationMinutes })}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 rounded-md border border-dashed border-line px-4 py-3 text-sm text-ink-muted">
                  {t("chapterLessonsPending")}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
