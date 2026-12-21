import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/i18n/content";
import { prisma } from "@/server/db";
import { examReport } from "@/server/services/reports";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DataTable } from "@/components/ui/DataTable";
import { QUESTION_TYPES } from "@/lib/constants/assessment";

/**
 * Examination reports page (exam CMS §4) — every figure comes from
 * examReport() (src/server/services/reports.ts), which computes from
 * persisted attempts only: class-wise, student-wise, subject-wise tables,
 * question difficulty statistics with common mistakes, weak topics and
 * revision recommendations. Filter: one examination (GET form) or the whole
 * academy. Empty states render per table when no data exists.
 */

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.reports" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminReportsPage({ params, searchParams }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tReports = await getTranslations({ locale, namespace: "admin.reports" });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tReports("loading")}
        </div>
      }
    >
      <ReportsSection locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}

async function ReportsSection({
  locale,
  searchParams,
}: {
  locale: AppLocale;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const examinationId =
    typeof sp.exam === "string" && sp.exam.trim() !== "" ? sp.exam : undefined;

  const [t, tGrading, tCommon, tNav, tNavItems, exams, report] = await Promise.all([
    getTranslations({ locale, namespace: "admin.reports" }),
    getTranslations({ locale, namespace: "admin.grading" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
    prisma.examination.findMany({
      select: { id: true, titleUr: true, scope: true },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    examReport(examinationId ? { examinationId } : {}),
  ]);

  const pct = (rate: number | null) =>
    rate === null ? t("questionStats.noData") : `${Math.round(rate * 100)}${locale === "ur" ? "٪" : "%"}`;

  const difficultyLabels: Record<string, string> = {
    hard: t("difficulty.hard"),
    medium: t("difficulty.medium"),
    easy: t("difficulty.easy"),
  };
  const typeLabels = Object.fromEntries(
    QUESTION_TYPES.map((qt) => [qt, tCommon(`questionTypes.${qt}`)]),
  ) as Record<string, string>;
  const typeLabel = (type: string) => typeLabels[type] ?? type;

  const hasAnyData =
    report.classes.length > 0 ||
    report.students.length > 0 ||
    report.subjects.length > 0 ||
    report.questions.length > 0 ||
    report.weak.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("reports") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      {/* examination filter — plain GET form */}
      <form method="get" className="mb-8 flex flex-wrap items-end gap-3 rounded-lg border border-line bg-surface-raised p-4 shadow-card">
        <label className="space-y-1">
          <span className="block text-xs font-bold text-ink-muted">{t("filter.exam")}</span>
          <select
            name="exam"
            defaultValue={examinationId ?? ""}
            className="rounded-md border border-line bg-surface-raised px-3 py-2 text-sm focus:border-primary focus:outline-none"
          >
            <option value="">{t("filter.all")}</option>
            {exams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.titleUr}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary-soft"
        >
          {t("filter.apply")}
        </button>
        <a href="?" className="rounded-md border border-line px-4 py-2 text-sm hover:border-primary/40">
          {t("filter.reset")}
        </a>
      </form>

      {!hasAnyData ? (
        <p className="rounded-lg border border-dashed border-line px-5 py-10 text-center text-ink-muted">
          {t("emptyAll")}
        </p>
      ) : (
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("classTable.title")}
            </h2>
            <DataTable
              caption={t("classTable.caption")}
              empty={t("classTable.empty")}
              columns={[
                { key: "exam", header: t("classTable.columns.exam") },
                { key: "attempts", header: t("classTable.columns.attempts") },
                { key: "students", header: t("classTable.columns.students") },
                { key: "average", header: t("classTable.columns.average") },
                { key: "passRate", header: t("classTable.columns.passRate") },
              ]}
              rows={report.classes.map((c) => ({
                exam: (
                  <span dir="rtl" lang="ur" className="font-urdu">
                    {c.titleUr}
                  </span>
                ),
                attempts: <span className="tabular-nums">{c.attempts}</span>,
                students: <span className="tabular-nums">{c.uniqueStudents}</span>,
                average: (
                  <span className="tabular-nums">
                    {c.averageScore === null ? t("questionStats.noData") : `${c.averageScore} / ${c.totalMarks}`}
                  </span>
                ),
                passRate: <span className="tabular-nums">{pct(c.passRate)}</span>,
              }))}
            />
          </section>

          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("studentTable.title")}
            </h2>
            <DataTable
              caption={t("studentTable.caption")}
              empty={t("studentTable.empty")}
              columns={[
                { key: "student", header: t("studentTable.columns.student") },
                { key: "attempts", header: t("studentTable.columns.attempts") },
                { key: "exams", header: t("studentTable.columns.exams") },
                { key: "best", header: t("studentTable.columns.best") },
                { key: "latest", header: t("studentTable.columns.latest") },
                { key: "result", header: t("studentTable.columns.latestResult") },
              ]}
              rows={report.students.map((s) => ({
                student: s.name,
                attempts: <span className="tabular-nums">{s.attempts}</span>,
                exams: <span className="tabular-nums">{s.examsTaken}</span>,
                best: <span className="tabular-nums">{s.bestScore ?? t("questionStats.noData")}</span>,
                latest: <span className="tabular-nums">{s.latestScore ?? t("questionStats.noData")}</span>,
                result: (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      s.latestPassed === null
                        ? "bg-surface-alt text-ink-muted"
                        : s.latestPassed
                          ? "bg-success/10 text-success"
                          : "bg-danger/10 text-danger"
                    }`}
                  >
                    {s.latestPassed === null
                      ? tCommon("attemptStatus.SUBMITTED")
                      : s.latestPassed
                        ? tGrading("passedLabel")
                        : tGrading("failedLabel")}
                  </span>
                ),
              }))}
            />
          </section>

          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("subjectTable.title")}
            </h2>
            <DataTable
              caption={t("subjectTable.caption")}
              empty={t("subjectTable.empty")}
              columns={[
                { key: "exam", header: t("subjectTable.columns.exam") },
                { key: "subject", header: t("subjectTable.columns.subject") },
                { key: "attempts", header: t("subjectTable.columns.attempts") },
                { key: "average", header: t("subjectTable.columns.average") },
                { key: "passRate", header: t("subjectTable.columns.passRate") },
              ]}
              rows={report.subjects.map((s) => ({
                exam: (
                  <span dir="rtl" lang="ur" className="font-urdu">
                    {s.titleUr}
                  </span>
                ),
                subject: <span>{s.subjectNameUr ?? "—"}</span>,
                attempts: <span className="tabular-nums">{s.attemptCount}</span>,
                average: (
                  <span className="tabular-nums">
                    {s.averageScore === null
                      ? t("questionStats.noData")
                      : `${s.averageScore} (${pct(s.averageRatio)})`}
                  </span>
                ),
                passRate: <span className="tabular-nums">{pct(s.passRate)}</span>,
              }))}
            />
          </section>

          <section>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {t("questionStats.title")}
            </h2>
            <DataTable
              caption={t("questionStats.caption")}
              empty={t("questionStats.empty")}
              columns={[
                { key: "question", header: t("questionStats.columns.question") },
                { key: "appearances", header: t("questionStats.columns.appearances") },
                { key: "correctRate", header: t("questionStats.columns.correctRate") },
                { key: "difficulty", header: t("questionStats.columns.difficulty") },
                { key: "mistakes", header: t("questionStats.columns.mistakes") },
              ]}
              rows={report.questions.map((q) => ({
                question: (
                  <div>
                    <span dir="rtl" lang="ur" className="block max-w-md font-urdu">
                      {q.bodyUr}
                    </span>
                    <span className="text-xs text-ink-muted">{typeLabel(q.type)}</span>
                  </div>
                ),
                appearances: <span className="tabular-nums">{q.appearances}</span>,
                correctRate: <span className="tabular-nums">{pct(q.correctRate)}</span>,
                difficulty: (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      q.difficultyLabel === "hard"
                        ? "bg-danger/10 text-danger"
                        : q.difficultyLabel === "easy"
                          ? "bg-success/10 text-success"
                          : "bg-warning/10 text-warning"
                    }`}
                  >
                    {q.difficultyLabel ? difficultyLabels[q.difficultyLabel] : t("questionStats.noData")}
                  </span>
                ),
                mistakes: (
                  <ul className="space-y-0.5 text-xs">
                    {q.commonMistakes.map((m, i) => (
                      <li key={i}>
                        <span dir="rtl" lang="ur" className="font-urdu">
                          {m.answerText}
                        </span>{" "}
                        <span className="tabular-nums text-ink-muted">×{m.count}</span>
                      </li>
                    ))}
                  </ul>
                ),
              }))}
            />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div>
              <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
                <span aria-hidden className="gold-rule inline-block w-8" />
                {t("weakTopics.title")}
              </h2>
              <DataTable
                caption={t("weakTopics.caption")}
                empty={t("weakTopics.empty")}
                columns={[
                  { key: "topic", header: t("weakTopics.columns.topic") },
                  { key: "kind", header: t("weakTopics.columns.kind") },
                  { key: "appearances", header: t("weakTopics.columns.appearances") },
                  { key: "correctRate", header: t("weakTopics.columns.correctRate") },
                ]}
                rows={report.weak.map((w) => ({
                  topic: (
                    <span dir="rtl" lang="ur" className="font-urdu">
                      {w.titleUr ?? w.objectiveUr ?? w.key}
                    </span>
                  ),
                  kind: t(`topicKind.${w.kind}`),
                  appearances: <span className="tabular-nums">{w.appearances}</span>,
                  correctRate: <span className="tabular-nums">{pct(w.correctRate)}</span>,
                }))}
              />
            </div>

            <div>
              <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
                <span aria-hidden className="gold-rule inline-block w-8" />
                {t("recommendations.title")}
              </h2>
              {report.recommendations.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line bg-surface-raised px-5 py-8 text-center text-ink-muted shadow-card">
                  {t("recommendations.empty")}
                </p>
              ) : (
                <ul className="space-y-2">
                  {report.recommendations.map((r) => (
                    <li
                      key={`${r.kind}-${r.titleUr ?? ""}`}
                      className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-sm shadow-card"
                    >
                      <span className="rounded-full bg-warning/10 px-2 py-0.5 text-xs font-bold text-warning">
                        {t(`topicKind.${r.kind}`)}
                      </span>{" "}
                      <span dir="rtl" lang="ur" className="ms-1 font-urdu">
                        {r.titleUr}
                      </span>
                      <p className="mt-1 text-xs text-ink-muted">
                        {t("recommendations.item", {
                          topic: r.titleUr ?? "",
                          rate: pct(r.correctRate),
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
