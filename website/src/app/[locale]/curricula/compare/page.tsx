import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickField, pickTitle, type AppLocale } from "@/i18n/content";
import { listProgrammeComparison } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ locale: string }>;
}

type Row = Awaited<ReturnType<typeof listProgrammeComparison>>[number];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "curricula" });
  return { title: t("compare.title"), description: t("compare.description") };
}

/** Urdu scholarly prose (guide §5): the recorded original keeps its script
 *  font and direction in every interface locale. */
function Urdu({ text }: { text: string }) {
  return (
    <span className="font-urdu" dir="rtl" lang="ur">
      {text}
    </span>
  );
}

export default async function ComparePage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [t, tP, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "curricula" }),
    getTranslations({ locale, namespace: "programmes" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const rows = await listProgrammeComparison();

  const compare = [
    {
      key: "duration",
      label: t("compare.rowDuration"),
      render: (p: Row) => <span className="tabular-nums">{t("durationYears", { years: p.durationYears })}</span>,
    },
    {
      key: "entry",
      label: tP("entryRequirements"),
      render: (p: Row) => (p.entryRequirementsUr ? <Urdu text={p.entryRequirementsUr} /> : "—"),
    },
    {
      key: "subjects",
      label: t("compare.rowSubjects"),
      render: (p: Row) => (
        <span className="tabular-nums">
          {t("compare.subjectsCount", { count: p.subjectCount })} ·{" "}
          {t("compare.academicYearsCount", { count: p.yearsCount })} ·{" "}
          {t("compare.hoursCount", { count: p.totalHours })}
        </span>
      ),
    },
    {
      key: "books",
      label: t("compare.rowBooks"),
      render: (p: Row) =>
        p.books.length > 0 ? (
          <>
            <Urdu text={p.books.map(([, title]) => title).slice(0, 6).join("، ")} />
            {p.books.length > 6 ? ` ${t("compare.booksSuffix", { count: p.books.length })}` : ""}
          </>
        ) : (
          "—"
        ),
    },
    {
      key: "depth",
      label: tP("depthOfStudy"),
      render: (p: Row) => (p.depthOfStudyUr ? <Urdu text={p.depthOfStudyUr} /> : "—"),
    },
    {
      // Prompt 11 §6 — exact coverage statement of each pathway.
      key: "coveredScope",
      label: t("compare.rowCoveredScope"),
      render: (p: Row) => (p.coveredScopeUr ? <Urdu text={p.coveredScopeUr} /> : "—"),
    },
    {
      key: "notCovered",
      label: t("compare.rowNotCovered"),
      render: (p: Row) => (p.notCoveredUr ? <Urdu text={p.notCoveredUr} /> : "—"),
    },
    {
      // Prompt 11 §5 — chapter-level mapping depth.
      key: "chapters",
      label: t("compare.rowChapterCoverage"),
      render: (p: Row) => (
        <span className="tabular-nums">
          {t("compare.chaptersCount", {
            mapped: p.mappedChapterCount,
            books: p.booksWithChapterCoverage,
          })}
        </span>
      ),
    },
    {
      // Prompt 11 §4 — institution-specific reference records.
      key: "references",
      label: t("compare.rowInstitutionalReferences"),
      render: (p: Row) =>
        p.institutionalReferences.length > 0 ? (
          <ul className="space-y-1">
            {p.institutionalReferences.map((r) => (
              <li key={r.versionLabel}>
                <Urdu text={r.institutionUr} />
                {r.verificationStatus === "VERIFIED" ? (
                  <span className="ms-1.5 rounded-full border border-accent/50 px-2 py-0.5 text-xs text-accent">
                    {tP("verificationVerified")}
                  </span>
                ) : (
                  <span className="ms-1.5 rounded-full border border-warning/50 px-2 py-0.5 text-xs text-warning">
                    {tP("verificationResearching")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          "—"
        ),
    },
    {
      // Exam-structure prose — scholarly content, kept in Urdu (guide §5).
      key: "exams",
      label: t("compare.rowExams"),
      render: (p: Row) => (
        <Urdu
          text={
            `ہر سال داخلی امتحانات + سالانہ امتحانات (کم از کم ۵۰٪)۔` +
            (p.dauraYears.length > 0
              ? ` دورۂ حدیث: ${p.dauraYears.map((y) => `سالِ ${y}`).join("، ")} (کم از کم ۵۵٪)۔`
              : "")
          }
        />
      ),
    },
    {
      key: "completion",
      label: tP("completionRequirements"),
      render: (p: Row) => (p.completionRequirementsUr ? <Urdu text={p.completionRequirementsUr} /> : "—"),
    },
    {
      key: "recognition",
      label: t("compare.rowRecognition"),
      render: (p: Row) => (
        <Picked text={pickField(locale, p.recognitionStatusEn, p.recognitionStatusUr)} />
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: t("breadcrumb"), href: "/curricula" },
          { label: t("compare.breadcrumb") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("compare.heading")}</h1>
        <p className="mt-3 max-w-4xl text-base leading-8 text-ink-muted">{t("compare.lead")}</p>
        {locale === "en" && (
          <p className="mt-2 text-sm text-ink-muted">{tCommon("originalUrduContent")}</p>
        )}
      </header>

      <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
        <table className="w-full min-w-[64rem] text-base">
          <caption className="sr-only">{t("compare.tableCaption")}</caption>
          <thead className="bg-surface-alt">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                {t("compare.compareColumn")}
              </th>
              {rows.map((p) => (
                <th key={p.id} scope="col" className="min-w-56 px-4 py-3 text-start">
                  <Link
                    href={`/programmes/${p.slug}`}
                    className="font-bold text-primary hover:underline"
                  >
                    {pickTitle(locale, p)}
                  </Link>
                  {locale === "en" && p.titleUr !== pickTitle(locale, p) ? (
                    <span className="mt-1 block text-xs font-normal text-ink-muted">
                      <Urdu text={p.titleUr} />
                    </span>
                  ) : (
                    p.titleEn && (
                      <span className="mt-1 block font-latin text-xs font-normal text-ink-muted">
                        {p.titleEn}
                      </span>
                    )
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.map((row) => (
              <tr key={row.key} className="border-t border-line/80 align-top">
                <th scope="row" className="bg-surface-alt/50 px-4 py-3 text-start font-bold">
                  {row.label}
                </th>
                {rows.map((p) => (
                  <td key={p.id} className="px-4 py-3 text-sm leading-7">
                    {row.render(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {rows.map((p) => (
          <Link
            key={p.id}
            href={`/programmes/${p.slug}/curriculum`}
            className="rounded-md border border-primary/40 px-5 py-2 text-base font-bold text-primary hover:bg-primary/5"
          >
            {t("compare.fullDocument", { title: pickTitle(locale, p) })}
          </Link>
        ))}
      </div>

      <p className="mt-6 rounded-lg border border-warning/40 bg-warning/5 px-5 py-4 text-sm leading-8 text-ink">
        {t("compare.disclaimer")}
      </p>
    </div>
  );
}

/** Locale-picked DB field (guide §4/§5): recorded Urdu keeps its script,
 *  English renders plain. */
function Picked({ text }: { text: string | null }) {
  if (text == null) return <>—</>;
  const urdu = /[؀-ۿ]/.test(text);
  return urdu ? <Urdu text={text} /> : <span>{text}</span>;
}
