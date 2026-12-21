import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickField, pickName, pickTitle, type AppLocale } from "@/i18n/content";
import {
  getProgramme,
  getProgrammeValidation,
  getYearDetail,
  staticParams,
} from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const { programmeSlugs } = await staticParams();
  return programmeSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const [t, programme] = await Promise.all([
    getTranslations({ locale, namespace: "programmes" }),
    getProgramme(slug),
  ]);
  if (!programme) return { title: t("curriculum.notFoundTitle") };
  const title = pickTitle(locale, programme);
  return {
    title: t("curriculum.metaTitle", { title }),
    description: t("curriculum.metaDescription", {
      title,
      years: programme.years.length,
    }),
  };
}

/** EN-only note marking a section published in its original Urdu (guide §5). */
function OriginalUrduNote({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return <p className="mt-1.5 text-xs leading-5 text-ink-muted">{text}</p>;
}

/** Urdu scholarly prose: original script and direction in every locale (§5). */
function Urdu({ text }: { text: string }) {
  return (
    <span className="font-urdu" dir="rtl" lang="ur">
      {text}
    </span>
  );
}

export default async function ProgrammeCurriculumPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);

  const [t, tCommon, tCurricula] = await Promise.all([
    getTranslations({ locale, namespace: "programmes" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "curricula" }),
  ]);
  const programme = await getProgramme(slug);
  if (!programme) notFound();
  const validation = await getProgrammeValidation(slug);
  const authority = validation?.versions.find((v) => v.status === "ACTIVE")?.authority;
  // Prompt 11 §4 — institution-specific reference versions (never mixed with
  // the Academy teaching version; DRAFT records cite their own institution).
  const institutionalVersions = (validation?.versions ?? []).filter(
    (v) => v.status !== "ACTIVE" && v.authority?.institution,
  );
  const title = pickTitle(locale, programme);

  // full detail for every year (objectives, mappings with books and prereqs)
  const years = await Promise.all(
    programme.years.map(async (y) => ({
      detail: await getYearDetail(slug, y.yearNumber),
      meta: y,
    })),
  );

  return (
    <div>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Breadcrumbs
          items={[
            { label: tCommon("home"), href: "/" },
            { label: tCurricula("breadcrumb"), href: "/curricula" },
            { label: title, href: `/programmes/${slug}` },
            { label: t("curriculum.breadcrumb") },
          ]}
        />

        <header className="ornament-band mb-8 rounded-lg border border-line bg-surface-raised p-6 shadow-card md:p-8">
          <p className="text-sm font-bold text-accent">{t("curriculum.eyebrow")}</p>
          <h1 className="mt-2 text-3xl font-bold text-primary">{title}</h1>
          {locale === "en" ? (
            <p className="mt-1 text-sm text-ink-muted">
              <Urdu text={programme.titleUr} />
            </p>
          ) : (
            <p className="font-latin mt-1 text-sm text-ink-muted">{programme.titleEn}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary tabular-nums">
              {t("curriculum.durationAndYears", {
                years: programme.durationYears,
                count: programme.years.length,
              })}
            </span>
            {(programme.recognitionStatusUr || programme.recognitionStatusEn) && (
              <span className="rounded-full border border-accent/50 px-3 py-1 text-accent">
                {pickField(locale, programme.recognitionStatusEn, programme.recognitionStatusUr)}
              </span>
            )}
          </div>
          {programme.depthOfStudyUr && (
            <>
              <p className="font-urdu mt-4 max-w-3xl text-base leading-8" dir="rtl" lang="ur">
                {programme.depthOfStudyUr}
              </p>
              <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
            </>
          )}
        </header>

        {programme.entryRequirementsUr && (
          <section className="mb-6 rounded-lg border border-primary/25 bg-primary/5 px-5 py-4">
            <h2 className="text-lg font-bold text-primary">{t("entryRequirements")}</h2>
            <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
            <p className="font-urdu mt-1 text-base leading-8" dir="rtl" lang="ur">
              {programme.entryRequirementsUr}
            </p>
          </section>
        )}

        {(programme.coveredScopeUr || programme.notCoveredUr) && (
          <section className="mb-6 grid gap-4 md:grid-cols-2">
            {programme.coveredScopeUr && (
              <div className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
                <h2 className="text-lg font-bold text-primary">{t("curriculum.coveredScopeTitle")}</h2>
                <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
                <p className="font-urdu mt-1 text-sm leading-7" dir="rtl" lang="ur">
                  {programme.coveredScopeUr}
                </p>
              </div>
            )}
            {programme.notCoveredUr && (
              <div className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
                <h2 className="text-lg font-bold text-primary">{t("curriculum.notCoveredTitle")}</h2>
                <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
                <p className="font-urdu mt-1 text-sm leading-7" dir="rtl" lang="ur">
                  {programme.notCoveredUr}
                </p>
              </div>
            )}
          </section>
        )}

        {programme.stages.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-xl font-bold text-primary">{t("stagesTitle")}</h2>
            <ol className="flex flex-wrap gap-2">
              {programme.stages.map((s) => (
                <li
                  key={s.id}
                  className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-sm font-bold text-ink shadow-card"
                >
                  {pickTitle(locale, s)}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Years — the full curriculum document */}
        <div className="space-y-8">
          {years.map(({ detail, meta }) => {
            if (!detail) return null;
            const { year, mappings } = detail;
            const yearTitle = pickTitle(locale, year);
            const totalHours =
              year.totalLearningHours ?? mappings.reduce((n, m) => n + (m.learningHours ?? 0), 0);
            return (
              <article
                key={meta.id}
                id={`year-${meta.yearNumber}`}
                className="rounded-lg border border-line bg-surface-raised p-6 shadow-card"
              >
                <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-4">
                  <h2 className="text-2xl font-bold text-primary">
                    {t("curriculum.yearHeading", { number: meta.yearNumber, title: yearTitle })}
                    {year.stage && (
                      <span className="ms-2 rounded-full bg-accent/10 px-3 py-1 align-middle text-xs font-bold text-accent">
                        {pickTitle(locale, year.stage)}
                      </span>
                    )}
                  </h2>
                  <span className="text-sm tabular-nums text-ink-muted">
                    {t("curriculum.hoursAndSubjects", {
                      hours: totalHours,
                      count: mappings.length,
                    })}
                  </span>
                </header>

                {year.objectivesUr && (
                  <p className="mb-4 text-base leading-9">
                    <strong className="text-primary">{t("curriculum.objectivesLabel")} </strong>
                    <Urdu text={year.objectivesUr} />
                  </p>
                )}

                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full min-w-[36rem] text-sm">
                    <caption className="sr-only">
                      {t("curriculum.tableCaption", { title: yearTitle })}
                    </caption>
                    <thead className="bg-surface-alt">
                      <tr>
                        <th scope="col" className="px-3 py-2 text-start font-bold">{t("tableSubject")}</th>
                        <th scope="col" className="px-3 py-2 text-start font-bold">{t("curriculum.tableObjectives")}</th>
                        <th scope="col" className="px-3 py-2 text-start font-bold">{t("prescribedBooksLabel")}</th>
                        <th scope="col" className="px-3 py-2 text-start font-bold">{t("curriculum.tableHours")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mappings.map((m) => (
                        <tr key={m.id} className="border-t border-line/80 align-top">
                          <td className="px-3 py-2.5 font-bold text-primary">
                            {pickName(locale, m.subject)}
                            {m.prerequisites.length > 0 && (
                              <span className="mt-1 block text-xs font-normal text-ink-muted">
                                {t("curriculum.prerequisitesShort")}{" "}
                                {m.prerequisites
                                  .map((p) => pickName(locale, p.prerequisiteMapping.subject))
                                  .join(" + ")}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 leading-7">
                            {m.objectivesUr ? <Urdu text={m.objectivesUr} /> : "—"}
                            {m.assessmentRequirementsUr && (
                              <span className="mt-1 block text-xs text-ink-muted">
                                {t("year.assessmentLabel")}{" "}
                                <Urdu text={m.assessmentRequirementsUr} />
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 leading-7">
                            {m.bookMappings.length > 0 ? (
                              <ul className="space-y-1.5">
                                {m.bookMappings.map((b) => (
                                  <li key={b.id}>
                                    <span aria-hidden className="rtl:hidden">→ </span>
                                    <span aria-hidden className="ltr:hidden">← </span>
                                    <Link
                                      href={`/library/${b.book.slug}`}
                                      className="font-bold text-accent hover:underline"
                                    >
                                      {pickTitle(locale, b.book)}
                                    </Link>
                                    {b.objectivesUr ? (
                                      <span className="font-urdu" dir="rtl" lang="ur"> ({b.objectivesUr})</span>
                                    ) : ""}
                                    {b.chapters.length > 0 && (
                                      <details className="mt-1 rounded-md bg-surface-alt/60 px-2.5 py-1.5">
                                        <summary className="cursor-pointer text-xs font-bold text-primary">
                                          {t("curriculum.chaptersCovered", { count: b.chapters.length })}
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
                                        {t("curriculum.editionLabel")}:{" "}
                                        <Urdu
                                          text={`${b.book.editions[0].publisher?.nameUr ?? ""} — ${b.book.editions[0].editionLabel}`}
                                        />
                                      </p>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums">{m.learningHours ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 grid gap-3 text-sm leading-7 md:grid-cols-3">
                  {year.revisionUnitsUr && (
                    <p className="rounded-md bg-surface-alt/60 px-3 py-2">
                      <strong className="text-ink">{t("curriculum.revisionLabel")} </strong>
                      <Urdu text={year.revisionUnitsUr} />
                    </p>
                  )}
                  {year.examinationsUr && (
                    <p className="rounded-md bg-surface-alt/60 px-3 py-2">
                      <strong className="text-ink">{t("curriculum.examsLabel")} </strong>
                      <Urdu text={year.examinationsUr} />
                    </p>
                  )}
                  {year.completionCriteriaUr && (
                    <p className="rounded-md bg-surface-alt/60 px-3 py-2">
                      <strong className="text-ink">{t("curriculum.completionLabel")} </strong>
                      <Urdu text={year.completionCriteriaUr} />
                    </p>
                  )}
                </div>

                <p className="mt-4 text-sm">
                  <Link
                    href={`/programmes/${slug}/years/${meta.yearNumber}`}
                    className="font-bold text-accent hover:underline"
                  >
                    {t("curriculum.viewYearPage")}
                  </Link>
                  <span aria-hidden className="rtl:hidden"> →</span>
                  <span aria-hidden className="ltr:hidden"> ←</span>
                </p>
              </article>
            );
          })}
        </div>

        {programme.completionRequirementsUr && (
          <section className="mt-8 rounded-lg border border-primary/25 bg-primary/5 px-5 py-4">
            <h2 className="text-lg font-bold text-primary">{t("completionRequirements")}</h2>
            <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
            <p className="font-urdu mt-1 text-base leading-8" dir="rtl" lang="ur">
              {programme.completionRequirementsUr}
            </p>
          </section>
        )}

        {/* Institution-specific reference versions (Prompt 11 §4) — kept
            strictly separate from the Academy teaching version above. */}
        {institutionalVersions.length > 0 && (
          <section className="mt-6 rounded-lg border border-accent/40 bg-accent/5 px-5 py-4 text-sm leading-7">
            <h2 className="text-base font-bold text-primary">{t("curriculum.institutionalReferencesTitle")}</h2>
            <p className="mt-0.5 text-xs text-ink-muted">{t("curriculum.institutionalReferencesNote")}</p>
            <ul className="mt-2 space-y-3">
              {institutionalVersions.map((v) => (
                <li key={v.id} className="rounded-md bg-surface-raised px-3 py-2.5">
                  <p className="font-bold text-ink">
                    <Urdu text={v.versionLabel} />
                    {v.authority?.institution && (
                      <span className="ms-2 rounded-full border border-accent/50 px-2 py-0.5 text-xs text-accent">
                        {v.authority.verificationStatus === "VERIFIED"
                          ? t("verificationVerified")
                          : t("verificationResearching")}
                      </span>
                    )}
                  </p>
                  {v.authority?.institution && (
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {pickName(locale, { nameUr: v.authority.institution.nameUr, nameEn: v.authority.institution.nameEn })}
                      {v.authority.sourceUrl && (
                        <>
                          {" · "}
                          <a
                            href={v.authority.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-accent hover:underline"
                          >
                            {t("sourceLabel")}
                          </a>
                        </>
                      )}
                    </p>
                  )}
                  {v.notesUr && (
                    <details className="mt-1">
                      <summary className="cursor-pointer text-xs font-bold text-primary">
                        {t("curriculum.referenceStructureSummary")}
                      </summary>
                      <p className="font-urdu mt-1 text-xs leading-7 text-ink" dir="rtl" lang="ur">
                        {v.notesUr}
                      </p>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {authority && (
          <section className="mt-6 rounded-lg border border-line bg-surface-alt/60 px-5 py-4 text-sm leading-7">
            <h2 className="text-base font-bold text-primary">{t("sourceAndVerification")}</h2>
            <p className="mt-1 text-ink-muted">
              {authority.authorityType === "INSTITUTIONAL"
                ? t("authorityInstitutional")
                : t("authorityAcademy")}{" "}
              —{" "}
              {authority.verificationStatus === "VERIFIED"
                ? t("verificationVerified")
                : authority.verificationStatus === "RESEARCHING"
                  ? t("verificationResearching")
                  : t("verificationReview")}
              {authority.sourcePublicationUr ? (
                <>
                  {" · "}
                  <Urdu text={authority.sourcePublicationUr} />
                </>
              ) : ""}
            </p>
            {authority.evidenceUr && (
              <p className="font-urdu mt-1 text-xs leading-6 text-ink-muted" dir="rtl" lang="ur">
                {authority.evidenceUr}
              </p>
            )}
          </section>
        )}

        <p className="mt-6 text-xs leading-6 text-ink-muted">{t("curriculum.bottomNote")}</p>
      </div>
    </div>
  );
}
