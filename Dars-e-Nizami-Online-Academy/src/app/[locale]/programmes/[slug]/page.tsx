import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickField, pickName, pickTitle, type AppLocale } from "@/i18n/content";
import {
  getProgramme,
  getProgrammeValidation,
  booksForSubjects,
  staticParams,
} from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";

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
  if (!programme) return { title: t("notFoundTitle") };
  return {
    title: pickTitle(locale, programme),
    description: pickField(locale, programme.descriptionEn, programme.descriptionUr) ?? undefined,
  };
}

/** Locale-picked DB field (guide §4/§5): the recorded Urdu original keeps
 *  its script font and direction; English values render plain. */
function Picked({ text, className = "" }: { text: string | null; className?: string }) {
  if (text == null) return null;
  const urdu = /[؀-ۿ]/.test(text);
  return (
    <span
      dir={urdu ? "rtl" : undefined}
      lang={urdu ? "ur" : undefined}
      className={`${urdu ? "font-urdu " : ""}${className}`}
    >
      {text}
    </span>
  );
}

/** EN-only note marking a section published in its original Urdu (guide §5). */
function OriginalUrduNote({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return <p className="mt-1.5 text-xs leading-5 text-ink-muted">{text}</p>;
}

export default async function ProgrammePage({ params }: Props) {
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

  const subjectIds = [
    ...new Set(programme.years.flatMap((y) => y.mappings.map((m) => m.subjectId))),
  ];

  // Catalogue books of the subjects this programme teaches (the detailed
  // year-by-year prescribed-book tables arrive with the verified curriculum).
  const programmeBooks = subjectIds.length ? await booksForSubjects(subjectIds) : [];
  const validation = await getProgrammeValidation(slug);
  const activeVersion = validation?.versions.find((v) => v.status === "ACTIVE");
  const authority = activeVersion?.authority;
  const title = pickTitle(locale, programme);

  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs
          items={[
            { label: tCommon("home"), href: "/" },
            { label: tCurricula("breadcrumb"), href: "/curricula" },
            { label: title },
          ]}
        />

        <header className="ornament-band rounded-lg border border-line bg-surface-raised p-6 shadow-card md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
              {t("durationBadge", { years: programme.durationYears })}
            </span>
            {(programme.recognitionStatusUr || programme.recognitionStatusEn) && (
              <span className="rounded-full border border-accent/50 px-3 py-1 text-xs text-accent">
                <Picked
                  text={pickField(locale, programme.recognitionStatusEn, programme.recognitionStatusUr)}
                />
              </span>
            )}
            {(programme.academicLevelUr || programme.academicLevelEn) && (
              <span className="rounded-full border border-line px-3 py-1 text-xs text-ink-muted">
                <Picked
                  text={pickField(locale, programme.academicLevelEn, programme.academicLevelUr)}
                />
              </span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-bold text-primary">{title}</h1>
          {locale === "en" ? (
            <p className="mt-1 text-sm text-ink-muted">
              <span className="font-urdu" dir="rtl" lang="ur">
                {programme.titleUr}
              </span>
            </p>
          ) : (
            <p className="font-latin mt-1 text-sm text-ink-muted">{programme.titleEn}</p>
          )}
          <p className="mt-4 max-w-3xl text-base leading-8">
            <Picked
              text={pickField(locale, programme.descriptionEn, programme.descriptionUr)}
            />
          </p>
          {(programme.targetLearnerUr || programme.targetLearnerEn) && (
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              <strong className="text-ink">{t("targetLearnerLabel")} </strong>
              <Picked
                text={pickField(locale, programme.targetLearnerEn, programme.targetLearnerUr)}
              />
            </p>
          )}
          <Link
            href={`/programmes/${slug}/years/1`}
            className="mt-6 inline-block rounded-md bg-accent px-6 py-2.5 text-base font-bold text-white hover:bg-accent-strong"
          >
            {t("startFromYearOne")}
          </Link>
        </header>

        {programme.structureStatusUr && (
          <Callout variant="important" title={t("structureStatusTitle")}>
            <p className="font-urdu" dir="rtl" lang="ur">
              {programme.structureStatusUr}
            </p>
            <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
          </Callout>
        )}

        {/* Prompt 5 — entry, depth, completion + source validation card */}
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {programme.entryRequirementsUr && (
            <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">{t("entryRequirements")}</h2>
              <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
              <p className="font-urdu mt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                {programme.entryRequirementsUr}
              </p>
            </section>
          )}
          {programme.depthOfStudyUr && (
            <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">{t("depthAndScope")}</h2>
              <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
              <p className="font-urdu mt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                {programme.depthOfStudyUr}
              </p>
            </section>
          )}
          {programme.completionRequirementsUr && (
            <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">{t("completionRequirements")}</h2>
              <OriginalUrduNote show={locale === "en"} text={tCommon("originalUrduContent")} />
              <p className="font-urdu mt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                {programme.completionRequirementsUr}
              </p>
            </section>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={`/programmes/${slug}/curriculum`}
            className="rounded-md bg-accent px-5 py-2 text-base font-bold text-white hover:bg-accent-strong"
          >
            {t("viewCurriculumDocument")}
          </Link>
          <Link
            href="/curricula/compare"
            className="rounded-md border border-primary/40 px-5 py-2 text-base font-bold text-primary hover:bg-primary/5"
          >
            {t("compareProgrammes")}
          </Link>
        </div>

        {/* Source validation record */}
        {authority && (
          <section className="mt-8 rounded-lg border border-line bg-surface-alt/60 px-5 py-4">
            <h2 className="text-base font-bold text-primary">{t("sourceAndVerification")}</h2>
            {locale === "en" &&
              (authority.sourcePublicationUr || authority.evidenceUr || activeVersion?.notesUr) && (
                <OriginalUrduNote show text={tCommon("originalUrduContent")} />
              )}
            <dl className="mt-2 grid gap-2 text-sm leading-7 md:grid-cols-2">
              <div>
                <dt className="font-bold text-ink">{t("authorityTypeLabel")}</dt>
                <dd className="text-ink-muted">
                  {authority.authorityType === "INSTITUTIONAL"
                    ? t("authorityInstitutional")
                    : t("authorityAcademy")}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-ink">{t("verificationStatusLabel")}</dt>
                <dd className="text-ink-muted">
                  {authority.verificationStatus === "VERIFIED"
                    ? t("verificationVerified")
                    : authority.verificationStatus === "RESEARCHING"
                      ? t("verificationResearching")
                      : t("verificationReview")}
                </dd>
              </div>
              {authority.sourcePublicationUr && (
                <div className="md:col-span-2">
                  <dt className="font-bold text-ink">{t("sourcePublicationLabel")}</dt>
                  <dd className="font-urdu text-ink-muted" dir="rtl" lang="ur">
                    {authority.sourcePublicationUr}
                  </dd>
                </div>
              )}
              {authority.evidenceUr && (
                <div className="md:col-span-2">
                  <dt className="font-bold text-ink">{t("evidenceLabel")}</dt>
                  <dd className="font-urdu text-ink-muted" dir="rtl" lang="ur">
                    {authority.evidenceUr}
                  </dd>
                </div>
              )}
              {authority.sourceUrl && (
                <div className="md:col-span-2">
                  <dt className="font-bold text-ink">{t("sourceLabel")}</dt>
                  <dd>
                    <a
                      href={authority.sourceUrl}
                      dir="ltr"
                      className="font-latin break-all text-accent hover:underline"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {authority.sourceUrl}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
            {activeVersion?.notesUr && (
              <p className="font-urdu mt-2 text-xs leading-6 text-ink-muted" dir="rtl" lang="ur">
                {activeVersion.notesUr}
              </p>
            )}
          </section>
        )}
      </div>

      {/* Year selection */}
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          {t("yearSelectionTitle")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {programme.years.map((y) => (
            <Link
              key={y.id}
              href={`/programmes/${slug}/years/${y.yearNumber}`}
              className="rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-raised"
            >
              {y.stage && (
                <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent">
                  {pickTitle(locale, y.stage)}
                </span>
              )}
              <h3 className="mt-2 text-lg font-bold text-primary">{pickTitle(locale, y)}</h3>
              {y.focusUr && (
                <p className="font-urdu mt-1.5 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                  {y.focusUr}
                </p>
              )}
              <p className="mt-3 text-xs text-ink-muted">
                {t("subjectsCount", { count: y.mappings.length })}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Programme stages (fifteen-year family) */}
      {programme.stages.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-10" />
            {t("stagesTitle")}
          </h2>
          <ol className="flex flex-wrap gap-3">
            {programme.stages.map((s) => (
              <li
                key={s.id}
                className="rounded-lg border border-line bg-surface-raised px-5 py-3 text-base font-bold text-ink shadow-card"
              >
                {pickTitle(locale, s)}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Subjects */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          {t("includedSubjectsTitle")}
        </h2>
        <div className="flex flex-wrap gap-2">
          {[...new Map(programme.years.flatMap((y) => y.mappings.map((m) => m.subject)).map((s) => [s.id, s])).values()].map((s) => (
            <Link
              key={s.id}
              href={`/subjects/${s.slug}`}
              className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-base text-ink transition-colors hover:border-primary/40 hover:text-primary"
            >
              {pickName(locale, s)}
            </Link>
          ))}
        </div>
      </section>

      {/* Catalogue books of these subjects */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          {t("booksTitle")}
        </h2>
        {programmeBooks.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
            <table className="w-full min-w-[36rem] text-base">
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-start font-bold">{t("tableBook")}</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-bold">{t("tableAuthor")}</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-bold">{t("tableSubject")}</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-bold">{t("tableLevel")}</th>
                </tr>
              </thead>
              <tbody>
                {programmeBooks.map((b) => (
                  <tr key={b.id} className="border-t border-line/80 hover:bg-surface-alt/50">
                    <td className="px-4 py-2.5">
                      <Link href={`/library/${b.slug}`} className="font-bold text-primary hover:underline">
                        {pickTitle(locale, b)}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{pickName(locale, b.author)}</td>
                    <td className="px-4 py-2.5">
                      <Link href={`/subjects/${b.subject.slug}`} className="hover:text-primary">
                        {pickName(locale, b.subject)}
                      </Link>
                    </td>
                    <td className="font-urdu px-4 py-2.5" dir="rtl" lang="ur">{b.academicImportanceUr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
            {t("booksEmpty")}
          </p>
        )}
      </section>
    </div>
  );
}
