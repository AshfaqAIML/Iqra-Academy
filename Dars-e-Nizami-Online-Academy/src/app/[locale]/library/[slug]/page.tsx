import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getBook, staticParams } from "@/server/queries/catalog";
import { Link } from "@/i18n/navigation";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";
import { BookStudyPanel } from "@/components/learn/BookStudyPanel";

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
  return { title: book ? pickTitle(locale, book) : t("fallbackTitle"), description: book?.descriptionUr };
}

/** Urdu/Arabic script test — scholarly fields keep their original language. */
const isUrdu = (s: string) => /[؀-ۿ]/.test(s);

export default async function BookPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const book = await getBook(slug);
  if (!book) notFound();

  const [t, tCommon, tNav] = await Promise.all([
    getTranslations({ locale, namespace: "library" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "navigation" }),
  ]);
  const languages: Record<string, string> = {
    ARABIC: tCommon("languages.ARABIC"),
    PERSIAN: tCommon("languages.PERSIAN"),
    URDU: tCommon("languages.URDU"),
  };
  const languageLabel = languages[book.originalLanguage] ?? book.originalLanguage;
  const publishedCount = book.lessons.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNav("items.home"), href: "/" },
          { label: tNav("items.library"), href: "/library" },
          { label: pickTitle(locale, book) },
        ]}
      />

      <header className="ornament-band rounded-lg border border-line bg-surface-raised p-6 shadow-card md:p-8">
        <p dir="rtl" lang="ar" className="font-arabic text-3xl leading-[2.2] text-primary">
          {book.titleAr}
        </p>
        <h1 className={`mt-2 text-2xl font-bold ${isUrdu(pickTitle(locale, book)) ? "font-urdu" : "font-latin"}`}>
          {pickTitle(locale, book)}
        </h1>
        <p className="mt-1 text-base text-ink-muted">{pickName(locale, book.author)}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link
            href={`/subjects/${book.subject.slug}`}
            className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary"
          >
            {pickName(locale, book.subject)}
          </Link>
          <span className="rounded-full bg-surface-alt px-3 py-1">{languageLabel}</span>
          {book.academicImportanceUr && (
            <span className="rounded-full bg-surface-alt px-3 py-1 font-urdu" dir="rtl" lang="ur">
              {book.academicImportanceUr}
            </span>
          )}
          {book.historicalPeriodUr && (
            <span className="rounded-full bg-surface-alt px-3 py-1 font-urdu" dir="rtl" lang="ur">
              {book.historicalPeriodUr}
            </span>
          )}
          {book.verificationStatus === "VERIFIED" && (
            <span className="rounded-full bg-success/10 px-3 py-1 text-success">{tCommon("verifiedBadge")}</span>
          )}
        </div>
        <p className="font-urdu mt-4 max-w-3xl text-base leading-8" dir="rtl" lang="ur">
          {book.descriptionUr}
        </p>
        {locale === "en" && (
          <p className="mt-1 text-sm italic text-ink-muted">{tCommon("originalUrduContent")}</p>
        )}
        {book.verificationNoteUr && (
          <p className="mt-2 text-sm leading-7 text-ink-muted">
            {t("verificationNoteLabel")}{" "}
            <span className="font-urdu" dir="rtl" lang="ur">
              {book.verificationNoteUr}
            </span>
          </p>
        )}
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            {t("chaptersHeading")}
          </h2>
          {book.chapters.length > 0 ? (
            <ol className="space-y-3">
              {book.chapters.map((c) => {
                const chapterTitle = pickTitle(locale, c);
                return (
                  <li
                    key={c.id}
                    className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3
                        className={`text-base font-bold text-primary ${isUrdu(chapterTitle) ? "font-urdu" : "font-latin"}`}
                        dir={isUrdu(chapterTitle) ? "rtl" : undefined}
                        lang={isUrdu(chapterTitle) ? "ur" : undefined}
                      >
                        {chapterTitle}
                      </h3>
                      <span className="text-xs text-ink-muted">
                        {t("publishedLessons", { count: c._count.lessons })}
                      </span>
                    </div>
                    <span className="mt-1 inline-block rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">
                      {t("proposedDivisionNote")}
                    </span>
                    {book.lessons
                      .filter((l) => l.chapterId === c.id)
                      .map((l) => (
                        <Link
                          key={l.id}
                          href={`/read/${l.uniqueLessonCode}`}
                          className="mt-2 block text-base text-accent hover:underline"
                        >
                          <span aria-hidden className="rtl:hidden">→</span>
                          <span aria-hidden className="ltr:hidden">←</span>{" "}
                          <span className="font-urdu" dir="rtl" lang="ur">
                            {l.titleUr}
                          </span>
                        </Link>
                      ))}
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
              {t("chaptersPending")}
            </p>
          )}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {/* §5 — search inside this book, continue reading, my progress */}
          <BookStudyPanel slug={book.slug} firstLessonCode={book.lessons[0]?.uniqueLessonCode ?? null} />

          <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
            <h3 className="mb-3 text-base font-bold text-primary">{t("infoTitle")}</h3>
            <dl className="space-y-2 text-sm leading-7">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">{t("subjectLabel")}</dt>
                <dd>{pickName(locale, book.subject)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">{t("infoLanguage")}</dt>
                <dd>{languageLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">{t("levelLabel")}</dt>
                <dd dir="rtl" lang="ur" className="font-urdu">
                  {book.academicImportanceUr ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">{t("infoEra")}</dt>
                <dd dir="rtl" lang="ur" className="font-urdu">
                  {book.historicalPeriodUr ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">{t("infoPublishedLessons")}</dt>
                <dd className="tabular-nums">{publishedCount}</dd>
              </div>
            </dl>
          </div>

          <Link
            href={`/library/${book.slug}/chapters`}
            className="block rounded-lg border border-primary/40 bg-primary/5 px-5 py-3 text-center text-base font-bold text-primary hover:bg-primary/10"
          >
            {t("viewChapterList")}
          </Link>

          {book.lessons.length > 0 && (
            <Link
              href={`/read/${book.lessons[0].uniqueLessonCode}`}
              className="block rounded-lg bg-primary px-5 py-3 text-center text-base font-bold text-on-primary hover:bg-primary-soft"
            >
              {t("readFirstLesson")}
            </Link>
          )}
        </aside>
      </div>

      <div className="mt-8">
        <Callout variant="important" title={t("copyrightTitle")}>
          {t("copyrightBody")}
        </Callout>
      </div>
    </div>
  );
}
