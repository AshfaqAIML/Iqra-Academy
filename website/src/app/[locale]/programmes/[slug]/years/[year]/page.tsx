import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import {
  getYearDetail,
  listSubjects,
  selectorProgrammes,
  booksForSubjects,
  staticParams,
} from "@/server/queries/catalog";
import { CourseSelector } from "@/components/learn/CourseSelector";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";

interface Props {
  params: Promise<{ locale: string; slug: string; year: string }>;
}

export async function generateStaticParams() {
  const { programmeYearParams } = await staticParams();
  return programmeYearParams;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug, year } = await params;
  const locale = rawLocale as AppLocale;
  const [t, detail] = await Promise.all([
    getTranslations({ locale, namespace: "programmes" }),
    getYearDetail(slug, Number(year)),
  ]);
  return {
    title: detail
      ? `${pickTitle(locale, detail.programme)} — ${pickTitle(locale, detail.year)}`
      : t("academicYearLabel"),
    description: detail?.year.objectivesUr ?? detail?.programme.descriptionUr,
  };
}

/** EN-only note marking a section published in its original Urdu (guide §5). */
function OriginalUrduNote({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return <p className="mt-1.5 text-xs leading-5 text-ink-muted">{text}</p>;
}

/** Urdu scholarly prose: original script and direction in every locale (§5). */
function Urdu({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`font-urdu ${className}`} dir="rtl" lang="ur">
      {text}
    </span>
  );
}

export default async function YearPage({ params }: Props) {
  const { locale: rawLocale, slug, year } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const yearNumber = Number(year);
  const detail = await getYearDetail(slug, yearNumber);
  if (!detail) notFound();
  const { programme, year: y, mappings } = detail;

  const [t, tCommon, tCurricula, selectorData, subjects] = await Promise.all([
    getTranslations({ locale, namespace: "programmes" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "curricula" }),
    selectorProgrammes(),
    listSubjects(),
  ]);
  void subjects;

  const prev = programme.years.find((x) => x.yearNumber === yearNumber - 1);
  const next = programme.years.find((x) => x.yearNumber === yearNumber + 1);

  const hasMappedBooks = mappings.some((m) => m.bookMappings.length > 0);
  const totalHours =
    y.totalLearningHours ?? mappings.reduce((n, m) => n + (m.learningHours ?? 0), 0);
  const programmeTitle = pickTitle(locale, programme);
  const yearTitle = pickTitle(locale, y);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: tCurricula("breadcrumb"), href: "/curricula" },
          { label: programmeTitle, href: `/programmes/${slug}` },
          { label: yearTitle },
        ]}
      />

      <header className="mb-6">
        {y.stage && (
          <span className="rounded-full bg-accent/10 px-3 py-1 text-sm font-bold text-accent">
            {pickTitle(locale, y.stage)}
          </span>
        )}
        <h1 className="mt-3 text-3xl font-bold text-primary">
          {programmeTitle} — {yearTitle}
        </h1>
        {y.focusUr && (
          <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
            <strong className="text-ink">{t("year.focusLabel")} </strong>
            <Urdu text={y.focusUr} />
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary tabular-nums">
            {t("year.learningHours", { hours: totalHours })}
          </span>
          <span className="rounded-full bg-surface-alt px-3 py-1">
            {t("subjectsShortCount", { count: mappings.length })}
          </span>
          <Link
            href={`/programmes/${slug}/curriculum`}
            className="rounded-full border border-accent/50 px-3 py-1 text-accent hover:bg-accent/5"
          >
            {t("viewCurriculumDocument")}
          </Link>
        </div>
      </header>

      <div className="mb-6">
        <CourseSelector programmes={selectorData} programmeSlug={slug} yearOrder={yearNumber} />
      </div>

      {/* Year objectives */}
      {y.objectivesUr && (
        <section className="mb-8 rounded-lg border border-primary/25 bg-primary/5 px-5 py-4">
          <h2 className="mb-2 text-lg font-bold text-primary">{t("year.objectivesTitle")}</h2>
          <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
          <p className="font-urdu text-base leading-9" dir="rtl" lang="ur">
            {y.objectivesUr}
          </p>
        </section>
      )}

      {programme.structureStatusUr && (
        <div className="mb-6">
          <Callout variant="important" title={t("structureStatusTitle")}>
            <p className="font-urdu" dir="rtl" lang="ur">
              {programme.structureStatusUr}
            </p>
            <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
          </Callout>
        </div>
      )}

      {/* Subject mappings with per-subject detail */}
      <section className="mt-8">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          {t("year.subjectsSectionTitle")}
        </h2>
        {locale === "en" && (
          <p className="mb-4 text-sm text-ink-muted">{tCommon("originalUrduContent")}</p>
        )}
        <div className="space-y-4">
          {mappings.map((m) => (
            <article
              key={m.id}
              className="rounded-lg border border-line bg-surface-raised p-5 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-primary">
                  <Link href={`/subjects/${m.subject.slug}`} className="hover:underline">
                    {pickName(locale, m.subject)}
                  </Link>
                </h3>
                <span className="rounded-full bg-surface-alt px-3 py-0.5 text-sm tabular-nums">
                  {t("year.hours", { hours: m.learningHours ?? 0 })}
                </span>
              </div>
              {m.objectivesUr && (
                <p className="font-urdu mt-2 text-base leading-8 text-ink-muted" dir="rtl" lang="ur">
                  {m.objectivesUr}
                </p>
              )}
              {m.bookMappings.length > 0 && (
                <div className="mt-3">
                  <h4 className="text-sm font-bold text-ink">{t("year.prescribedBooks")}</h4>
                  <ul className="mt-1.5 space-y-1">
                    {m.bookMappings.map((b) => (
                      <li key={b.id} className="text-sm leading-7">
                        <span aria-hidden className="rtl:hidden">→ </span>
                        <span aria-hidden className="ltr:hidden">← </span>
                        <Link
                          href={`/library/${b.book.slug}`}
                          className="font-bold text-accent hover:underline"
                        >
                          {pickTitle(locale, b.book)}
                        </Link>
                        {" — "}
                        {pickName(locale, b.book.author)}
                        {b.objectivesUr ? (
                          <Urdu className="text-ink-muted" text={` · ${b.objectivesUr}`} />
                        ) : ""}
                        {b.chapters.length > 0 && (
                          <details className="mt-1 rounded-md bg-surface-alt/60 px-2.5 py-1.5">
                            <summary className="cursor-pointer text-xs font-bold text-primary">
                              {t("year.chaptersCovered", { count: b.chapters.length })}
                            </summary>
                            <ol className="mt-1 list-decimal space-y-0.5 ps-4 text-xs leading-6">
                              {b.chapters.map((c) => (
                                <li key={c.id}>
                                  {c.bookChapter.titleAr && (
                                    <span className="font-urdu" dir="rtl" lang="ar">
                                      {c.bookChapter.titleAr}
                                    </span>
                                  )}{" "}
                                  <span className="font-urdu text-ink-muted" dir="rtl" lang="ur">
                                    — {c.bookChapter.titleUr}
                                  </span>
                                </li>
                              ))}
                            </ol>
                            {b.chapters[0]?.lessonsPolicyUr && (
                              <p className="font-urdu mt-1.5 text-xs leading-6 text-ink" dir="rtl" lang="ur">
                                {b.chapters[0].lessonsPolicyUr}
                              </p>
                            )}
                          </details>
                        )}
                        {b.book.editions.length > 0 && (
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {t("year.editionLabel")}:{" "}
                            <Urdu
                              text={`${b.book.editions[0].publisher?.nameUr ?? ""} — ${b.book.editions[0].editionLabel}`}
                            />
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {m.prerequisites.length > 0 && (
                <p className="mt-2 text-sm leading-7 text-ink-muted">
                  <strong className="text-ink">{t("year.prerequisitesLabel")} </strong>
                  {m.prerequisites
                    .map((p) => pickName(locale, p.prerequisiteMapping.subject))
                    .join(" + ")}
                </p>
              )}
              {m.assessmentRequirementsUr && (
                <p className="mt-2 text-sm leading-7 text-ink-muted">
                  <strong className="text-ink">{t("year.assessmentLabel")} </strong>
                  <Urdu text={m.assessmentRequirementsUr} />
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Fallback catalogue books when the year has no mapped book list */}
      {!hasMappedBooks && (
        <section className="mt-10">
          <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-10" />
            {t("year.relatedBooksTitle")}
          </h2>
          <YearBookList mappingSubjectIds={mappings.map((m) => m.subjectId)} locale={locale} />
        </section>
      )}

      {/* Revision + exams + completion */}
      {(y.revisionUnitsUr || y.examinationsUr || y.completionCriteriaUr) && (
        <section className="mt-10">
          {locale === "en" && (
            <p className="mb-4 text-sm text-ink-muted">{tCommon("originalUrduContent")}</p>
          )}
          <div className="grid gap-4 md:grid-cols-3">
            {y.revisionUnitsUr && (
              <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <h2 className="text-base font-bold text-primary">{t("year.revisionTitle")}</h2>
                <p className="font-urdu mt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                  {y.revisionUnitsUr}
                </p>
              </div>
            )}
            {y.examinationsUr && (
              <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <h2 className="text-base font-bold text-primary">{t("year.examsTitle")}</h2>
                <p className="font-urdu mt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                  {y.examinationsUr}
                </p>
              </div>
            )}
            {y.completionCriteriaUr && (
              <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <h2 className="text-base font-bold text-primary">{t("year.completionTitle")}</h2>
                <p className="font-urdu mt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                  {y.completionCriteriaUr}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      <nav aria-label={t("year.yearNavLabel")} className="mt-12 flex items-stretch justify-between gap-3">
        {prev ? (
          <Link
            href={`/programmes/${slug}/years/${prev.yearNumber}`}
            className="flex-1 rounded-lg border border-line bg-surface-raised px-5 py-4 hover:border-primary/40"
          >
            <span className="text-sm text-ink-muted">
              <span aria-hidden className="rtl:hidden">← </span>
              <span aria-hidden className="ltr:hidden">→ </span>
              {t("year.previousYear")}
            </span>
            <span className="mt-1 block font-bold text-primary">{pickTitle(locale, prev)}</span>
          </Link>
        ) : (
          <span className="flex-1" aria-hidden />
        )}
        {next ? (
          <Link
            href={`/programmes/${slug}/years/${next.yearNumber}`}
            className="flex-1 rounded-lg border border-primary/40 bg-primary/5 px-5 py-4 text-end hover:bg-primary/10"
          >
            <span className="text-sm text-ink-muted">
              {t("year.nextYear")}
              <span aria-hidden className="rtl:hidden"> →</span>
              <span aria-hidden className="ltr:hidden"> ←</span>
            </span>
            <span className="mt-1 block font-bold text-primary">{pickTitle(locale, next)}</span>
          </Link>
        ) : (
          <span className="flex-1 rounded-lg border border-dashed border-line px-5 py-4 text-end text-sm text-ink-muted">
            {t("year.lastYearNote")}
          </span>
        )}
      </nav>
    </div>
  );
}

/** Fallback catalogue book list for years without mapped book lists. */
async function YearBookList({
  mappingSubjectIds,
  locale,
}: {
  mappingSubjectIds: string[];
  locale: AppLocale;
}) {
  const books = await booksForSubjects(mappingSubjectIds);
  if (books.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
        {await (await getTranslations({ locale, namespace: "programmes" }))("year.booksEmpty")}
      </p>
    );
  }
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {books.map((b) => (
        <Link
          key={b.id}
          href={`/library/${b.slug}`}
          className="rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
        >
          <p dir="rtl" lang="ar" className="font-arabic text-lg text-primary">
            {b.titleAr}
          </p>
          <p className="mt-1 text-base font-bold">{pickTitle(locale, b)}</p>
          <p className="mt-1 text-sm text-ink-muted">{pickName(locale, b.author)}</p>
        </Link>
      ))}
    </div>
  );
}
