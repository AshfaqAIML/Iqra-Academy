import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getBookDetailCached } from "@/server/queries/library";
import { programmeSlug, staticParams } from "@/server/queries/catalog";
import {
  COPYRIGHT_STATUSES,
  COPYRIGHT_STATUS_LABELS_UR,
  VIDEO_LANGUAGE_LABELS_UR,
  type CopyrightStatus,
} from "@/lib/constants/library";
import { Link } from "@/i18n/navigation";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";
import { EmptyState } from "@/components/ui/EmptyState";
import { BookStudyPanel } from "@/components/learn/BookStudyPanel";
import { VideoEmbed } from "@/components/learn/VideoEmbed";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

// Book detail renders from the cached query (getBookDetailCached — minutes
// cache profile, so admin edits appear soon after a revalidation) and is
// prerendered at build time per book, exactly like the chapters page: the
// uncached per-request variant rendered an empty shell on deployments
// without a runtime database (the navigation course → year → book ends here).
export async function generateStaticParams() {
  const { bookSlugs } = await staticParams();
  return bookSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const [t, book] = await Promise.all([getTranslations({ locale, namespace: "library" }), getBookDetailCached(slug)]);
  return {
    title: book ? pickTitle(locale, book) : t("fallbackTitle"),
    description: book?.descriptionUr,
  };
}

/** Urdu/Arabic script test — scholarly fields keep their original language. */
const isUrdu = (s: string) => /[؀-ۿ]/.test(s);

/** YouTube URL → embed id (the privacy-conscious VideoEmbed takes the id). */
function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

export default async function BookPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const book = await getBookDetailCached(slug);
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

  /** Honest copyright vocabulary (§6) — Urdu constants, English dictionary. */
  const copyrightLabel = (status: string): string => {
    if (!(COPYRIGHT_STATUSES as readonly string[]).includes(status)) return status;
    return locale === "ur"
      ? COPYRIGHT_STATUS_LABELS_UR[status as CopyrightStatus]
      : t(`copyrightStatus.${status as CopyrightStatus}`);
  };

  const publishedCount = book.lessons.length;

  // Curriculum placements — programme (URL from family+variant) → year → subject.
  const seen = new Set<string>();
  const placements = book.programBookMappings
    .map((m) => m.subjectMapping)
    .filter((m) => m.academicYear)
    .map((m) => ({
      slug: programmeSlug(m.academicYear.program.familyKey, m.academicYear.program.variantKey),
      programme: m.academicYear.program,
      yearNumber: m.academicYear.yearNumber,
      subject: m.subject,
    }))
    .filter((p) => {
      const key = `${p.slug}-${p.yearNumber}-${p.subject.slug}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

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
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-base">
          <Link href={`/authors/${book.author.slug}`} className="text-accent hover:underline">
            <span className={isUrdu(pickName(locale, book.author)) ? "font-urdu" : "font-latin"}>
              {pickName(locale, book.author)}
            </span>
          </Link>
          {book.author.nameAr && (
            <>
              <span aria-hidden className="text-ink-muted">·</span>
              <span dir="rtl" lang="ar" className="font-arabic text-ink-muted">
                {book.author.nameAr}
              </span>
            </>
          )}
        </p>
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
          <span className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary">
            {copyrightLabel(book.copyrightStatus)}
          </span>
          {book.verificationStatus === "VERIFIED" && (
            <span className="rounded-full bg-success/10 px-3 py-1 text-success">{tCommon("verifiedBadge")}</span>
          )}
        </div>
        <p className="font-urdu mt-4 max-w-3xl text-base leading-8" dir="rtl" lang="ur">
          {book.descriptionUr}
        </p>
        {locale === "en" && <p className="mt-1 text-sm italic text-ink-muted">{tCommon("originalUrduContent")}</p>}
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
        <div className="space-y-10">
          {/* §1 — author biography (only recorded data, never invented) */}
          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("authorBioHeading")}
            </h2>
            {book.author.bioUr ? (
              <p className="font-urdu rounded-lg border border-line bg-surface-raised px-5 py-4 text-base leading-8 shadow-card" dir="rtl" lang="ur">
                {book.author.bioUr}
              </p>
            ) : (
              <EmptyState title={t("bioEmptyTitle")} body={t("bioEmptyBody")} />
            )}
          </section>

          {/* §1 — subject + related subjects */}
          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("relatedSubjectsTitle")}
            </h2>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/subjects/${book.subject.slug}`}
                className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary hover:bg-primary/20"
              >
                {pickName(locale, book.subject)}
              </Link>
              {book.bookSubjects.map((bs) => (
                <Link
                  key={bs.id}
                  href={`/subjects/${bs.subject.slug}`}
                  className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-sm transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {pickName(locale, bs.subject)}
                </Link>
              ))}
            </div>
            {book.bookSubjects.length === 0 && (
              <p className="mt-3 rounded-lg border border-dashed border-line px-5 py-4 text-center text-sm text-ink-muted">
                {t("relatedSubjectsEmptyBody")}
              </p>
            )}
          </section>

          {/* §1 — table of contents (chapters + published-lesson counts) */}
          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("chaptersHeading")}
            </h2>
            {book.chapters.length > 0 ? (
              <ol className="space-y-3">
                {book.chapters.map((c) => (
                  <li key={c.id} className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-urdu text-base font-bold text-primary" dir="rtl" lang="ur">
                        <span className="text-ink-muted">{c.orderIndex}.</span> {c.titleUr}
                      </h3>
                      <span className="text-xs text-ink-muted">
                        {t("publishedLessons", { count: c._count.lessons })}
                      </span>
                    </div>
                    {c.titleAr && (
                      <p dir="rtl" lang="ar" className="font-arabic mt-1 text-base leading-8 text-ink-muted">
                        {c.titleAr}
                      </p>
                    )}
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
                ))}
              </ol>
            ) : (
              <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
                {t("chaptersPending")}
              </p>
            )}
          </section>

          {/* §1 — curriculum programmes using the book */}
          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("curriculumUsageTitle")}
            </h2>
            {placements.length > 0 ? (
              <ul className="space-y-3">
                {placements.map((p) => (
                  <li
                    key={`${p.slug}-${p.yearNumber}-${p.subject.slug}`}
                    className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-line bg-surface-raised px-5 py-3 text-sm shadow-card"
                  >
                    <Link href={`/programmes/${p.slug}`} className="font-bold text-primary hover:underline">
                      {pickTitle(locale, p.programme)}
                    </Link>
                    <span aria-hidden className="text-ink-muted">·</span>
                    <Link href={`/programmes/${p.slug}/years/${p.yearNumber}`} className="hover:text-primary">
                      {tCommon("yearLabel", { number: p.yearNumber })}
                    </Link>
                    <span aria-hidden className="text-ink-muted">·</span>
                    <Link href={`/subjects/${p.subject.slug}`} className="hover:text-primary">
                      <span className={isUrdu(pickName(locale, p.subject)) ? "font-urdu" : "font-latin"}>
                        {pickName(locale, p.subject)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
                {t("curriculumUsageEmptyBody")}
              </p>
            )}
          </section>

          {/* §1 — authorised editions */}
          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("editionsTitle")}
            </h2>
            {book.editions.length > 0 ? (
              <ul className="space-y-3">
                {book.editions.map((e) => (
                  <li key={e.id} className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
                    <p className="font-urdu text-base font-bold text-primary" dir="rtl" lang="ur">
                      {e.editionLabel}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
                      {e.publisher && (
                        <span>
                          <span className="font-urdu" dir="rtl" lang="ur">
                            {e.publisher.nameUr}
                          </span>
                          {e.publisher.nameEn && locale === "en" && ` · ${e.publisher.nameEn}`}
                        </span>
                      )}
                      {e.yearPublishedGregorian != null && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="tabular-nums">{e.yearPublishedGregorian}</span>
                        </>
                      )}
                      <span aria-hidden>·</span>
                      <span>{t("editionVolumes", { count: e.volumeCount })}</span>
                      {e._count.passages > 0 && (
                        <>
                          <span aria-hidden>·</span>
                          <span>{t("editionPassages", { count: e._count.passages })}</span>
                        </>
                      )}
                    </p>
                    <p className="mt-2 text-xs">
                      <span className="font-bold">{t("copyrightStatusLabel")}:</span>{" "}
                      {copyrightLabel(e.licenseStatus)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title={t("editionsEmptyTitle")} body={t("editionsEmptyBody")} />
            )}
          </section>

          {/* §1 — published lessons of the book (lesson codes → reader) */}
          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("relatedLessonsTitle")} ({publishedCount})
            </h2>
            {book.lessons.length > 0 ? (
              <ul className="space-y-3">
                {book.lessons.map((l) => (
                  <li key={l.id}>
                    <Link
                      href={`/read/${l.uniqueLessonCode}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-3 shadow-card hover:border-primary/40"
                    >
                      <span className="font-urdu text-base font-bold text-primary" dir="rtl" lang="ur">
                        {l.titleUr}
                      </span>
                      <span className="font-latin text-xs text-ink-muted" dir="ltr">
                        {l.uniqueLessonCode}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title={t("lessonsEmptyTitle")} body={t("lessonsEmptyBody")} />
            )}
          </section>

          {/* §3 — published video resources for the book (optional supplement) */}
          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("bookVideosTitle")}
            </h2>
            {book.videos.length > 0 ? (
              <ul className="space-y-4">
                {book.videos.map((v) => (
                  <li key={v.id}>
                    <VideoEmbed videoId={youtubeId(v.youtubeUrl) ?? ""} title={v.titleUr} />
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                      <span className="rounded-full bg-surface-alt px-2.5 py-0.5">
                        {VIDEO_LANGUAGE_LABELS_UR[v.language as keyof typeof VIDEO_LANGUAGE_LABELS_UR] ?? v.language}
                      </span>
                      {v.externalUrl && (
                        <a
                          href={v.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:underline"
                        >
                          {t("watchExternal")}
                        </a>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title={t("videosEmptyTitle")} body={t("videosEmptyBody")} />
            )}
          </section>
        </div>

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
                <dt className="text-ink-muted">{t("authorLabel")}</dt>
                <dd>
                  <Link href={`/authors/${book.author.slug}`} className="hover:text-primary hover:underline">
                    {pickName(locale, book.author)}
                  </Link>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">{t("infoLanguage")}</dt>
                <dd>{languageLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">{t("academicImportanceLabel")}</dt>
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
                <dt className="text-ink-muted">{t("copyrightStatusLabel")}</dt>
                <dd className="text-end">{copyrightLabel(book.copyrightStatus)}</dd>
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
