import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/i18n/content";
import { prisma } from "@/server/db";
import { marksFor } from "@/server/services/exams";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DataTable } from "@/components/ui/DataTable";
import { GradeAnswerForm } from "@/components/admin/exam/GradeAnswerForm";
import {
  AUTO_GRADED_QUESTION_TYPES,
  QUESTION_TYPES,
} from "@/lib/constants/assessment";

/**
 * Teacher grading desk (exam CMS §3). Queue = SUBMITTED attempts × ungraded
 * answers of RUBRIC-graded / non-auto questions (needsRubric in grading.ts).
 * Per attempt: student, exam, the auto/teacher score split and every pending
 * descriptive answer with its question, the student's answer, the grading
 * guidance (AnswerKey.explanationUr per the answer-shape protocol) and the
 * per-question marks bound (questionMarksFor over the exam's selection).
 */

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.grading" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminGradingPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tGrading = await getTranslations({ locale, namespace: "admin.grading" });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-24 text-center text-base text-ink-muted">
          {tGrading("loading")}
        </div>
      }
    >
      <GradingDesk locale={locale} />
    </Suspense>
  );
}

type AnswerShape =
  | { index?: number; indexes?: number[]; text?: string; lines?: string[]; pairs?: Record<string, string> }
  | null;

async function GradingDesk({ locale }: { locale: AppLocale }) {
  const [t, tCommon, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.grading" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  const [pending, gradedAttempts] = await Promise.all([
    prisma.studentAnswer.findMany({
      where: {
        attempt: { status: "SUBMITTED" },
        teacherScore: null,
        OR: [
          { question: { gradingMode: "RUBRIC" } },
          { question: { type: { notIn: [...AUTO_GRADED_QUESTION_TYPES] } } },
        ],
      },
      include: {
        question: { include: { key: true } },
        attempt: {
          include: {
            user: { include: { profile: true } },
            examination: true,
            answers: true,
          },
        },
      },
      orderBy: { attempt: { startedAt: "asc" } },
      take: 200,
    }),
    prisma.studentAttempt.findMany({
      where: { status: "GRADED" },
      include: {
        user: { include: { profile: true } },
        examination: true,
        answers: true,
      },
      orderBy: { submittedAt: "desc" },
      take: 10,
    }),
  ]);

  // group the pending answers by attempt
  const byAttempt = new Map<
    string,
    {
      studentName: string;
      attemptNumber: number;
      examTitleUr: string;
      examId: string;
      totalMarks: number;
      passingScore: number;
      marks: Record<string, number>;
      autoSum: number;
      teacherSum: number;
      pendingCount: number;
      answers: typeof pending;
    }
  >();
  for (const sa of pending) {
    const attempt = sa.attempt;
    const marks = marksFor(attempt.examination);
    const autoSum = attempt.answers.reduce((sum, a) => sum + (a.autoScore ?? 0), 0);
    const teacherSum = attempt.answers.reduce((sum, a) => sum + (a.teacherScore ?? 0), 0);
    const entry = byAttempt.get(attempt.id) ?? {
      studentName: attempt.user.profile?.displayName ?? attempt.user.email,
      attemptNumber: attempt.attemptNumber,
      examTitleUr: attempt.examination.titleUr,
      examId: attempt.examination.id,
      totalMarks: attempt.examination.totalMarks,
      passingScore: attempt.examination.passingScore,
      marks,
      autoSum,
      teacherSum,
      pendingCount: 0,
      answers: [] as typeof pending,
    };
    entry.pendingCount += 1;
    entry.answers.push(sa);
    byAttempt.set(attempt.id, entry);
  }
  const attemptQueue = [...byAttempt.values()];

  const typeLabels = Object.fromEntries(
    QUESTION_TYPES.map((qt) => [qt, tCommon(`questionTypes.${qt}`)]),
  ) as Record<string, string>;
  const typeLabel = (type: string) => typeLabels[type] ?? type;
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("grading") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      <section>
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("queueHeading", { count: pending.length })}
        </h2>
        {attemptQueue.length === 0 && (
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-ink-muted">
            {t("emptyQueue")}
          </p>
        )}
        <div className="space-y-6">
          {attemptQueue.map((attempt) => (
            <article key={attempt.examId + attempt.attemptNumber} className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/70 pb-3">
                <div>
                  <p className="text-base font-bold">{attempt.studentName}</p>
                  <p dir="rtl" lang="ur" className="mt-0.5 font-urdu text-sm text-ink-muted">
                    {attempt.examTitleUr}
                  </p>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                  {t("attemptBadge", { number: attempt.attemptNumber })}
                </span>
              </header>

              {/* per-attempt score summary: auto part vs teacher part */}
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                <span>{t("summary.auto", { score: attempt.autoSum })}</span>
                <span>{t("summary.teacher", { score: attempt.teacherSum })}</span>
                <span className="font-bold text-primary">
                  {t("summary.pending", { count: attempt.pendingCount })}
                </span>
              </p>

              <div className="mt-4 space-y-5">
                {attempt.answers.map((sa) => {
                  const max = attempt.marks[sa.questionId] ?? 1;
                  const answer = sa.answer as AnswerShape;
                  return (
                    <div key={sa.id} className="rounded-md border border-line p-4">
                      <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span className="rounded-full bg-surface-alt px-2 py-0.5 font-bold">
                          {typeLabel(sa.question.type)}
                        </span>
                        <span>{t("questionMeta.marks", { max })}</span>
                      </p>
                      <p dir="rtl" lang="ur" className="mt-2 font-urdu text-base leading-8">
                        {sa.question.bodyUr}
                      </p>
                      {sa.question.bodyAr && (
                        <p dir="rtl" lang="ar" className="mt-1 font-arabic text-base leading-8">
                          {sa.question.bodyAr}
                        </p>
                      )}

                      <div className="mt-3 rounded-md bg-surface-alt/50 px-3 py-2">
                        <p className="text-xs font-bold text-ink-muted">{t("studentAnswer")}</p>
                        <StudentAnswerView answer={answer} emptyLabel={t("noAnswerText")} />
                      </div>

                      {sa.question.key?.explanationUr && (
                        <div className="mt-2 rounded-md bg-primary/5 px-3 py-2">
                          <p className="text-xs font-bold text-primary">{t("rubricHeading")}</p>
                          <p dir="rtl" lang="ur" className="mt-1 font-urdu text-sm leading-7">
                            {sa.question.key.explanationUr}
                          </p>
                        </div>
                      )}

                      <GradeAnswerForm answerId={sa.id} max={max} />
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("gradedHeading", { count: gradedAttempts.length })}
        </h2>
        {gradedAttempts.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
            {t("gradedEmpty")}
          </p>
        ) : (
          <DataTable
            caption={t("gradedCaption")}
            columns={[
              { key: "student", header: t("columns.student") },
              { key: "exam", header: t("columns.exam") },
              { key: "score", header: t("columns.score") },
              { key: "passed", header: t("columns.passed") },
              { key: "split", header: t("columns.status") },
            ]}
            rows={gradedAttempts.map((a) => {
              const autoSum = a.answers.reduce((sum, x) => sum + (x.autoScore ?? 0), 0);
              const teacherSum = a.answers.reduce((sum, x) => sum + (x.teacherScore ?? 0), 0);
              return {
                student: a.user.profile?.displayName ?? a.user.email,
                exam: (
                  <span dir="rtl" lang="ur" className="font-urdu">
                    {a.examination.titleUr}
                  </span>
                ),
                score: (
                  <span className="tabular-nums">
                    {t("scorePair", { score: a.score ?? 0, total: a.examination.totalMarks })}
                  </span>
                ),
                passed: (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      a.passed ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                    }`}
                  >
                    {a.passed ? t("passedLabel") : t("failedLabel")}
                  </span>
                ),
                split: (
                  <span className="text-xs text-ink-muted">
                    {t("autoTeacherSplit", { auto: autoSum, teacher: teacherSum })} ·{" "}
                    {a.submittedAt ? a.submittedAt.toLocaleDateString(dateLocale) : "—"}
                  </span>
                ),
              };
            })}
          />
        )}
      </section>
    </div>
  );
}

/** Free-form student answers rendered per the answer-shape protocol. */
function StudentAnswerView({ answer, emptyLabel }: { answer: AnswerShape; emptyLabel: string }) {
  if (answer === null || answer === undefined) {
    return <p className="mt-1 text-sm text-ink-muted">{emptyLabel}</p>;
  }
  if (typeof answer.text === "string" && answer.text.trim() !== "") {
    return (
      <p dir="rtl" lang="ur" className="mt-1 font-urdu text-sm leading-7">
        {answer.text}
      </p>
    );
  }
  if (Array.isArray(answer.lines) && answer.lines.length > 0) {
    return (
      <ul className="mt-1 list-inside list-disc space-y-0.5">
        {answer.lines.map((line, i) => (
          <li key={i} dir="rtl" lang="ur" className="font-urdu text-sm leading-7">
            {line}
          </li>
        ))}
      </ul>
    );
  }
  if (answer.pairs && Object.keys(answer.pairs).length > 0) {
    return (
      <ul className="mt-1 space-y-0.5 text-sm">
        {Object.entries(answer.pairs).map(([left, right]) => (
          <li key={left} className="flex items-center gap-2">
            <span className="font-latin text-xs text-ink-muted">{left}</span>
            <span aria-hidden>→</span>
            <span className="font-latin text-xs text-ink-muted">{right}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (typeof answer.index === "number") {
    return <p className="mt-1 text-sm tabular-nums">#{answer.index + 1}</p>;
  }
  if (Array.isArray(answer.indexes)) {
    return (
      <p className="mt-1 text-sm tabular-nums">
        {answer.indexes.map((i) => `#${i + 1}`).join(" · ")}
      </p>
    );
  }
  return <p className="mt-1 text-sm text-ink-muted">{emptyLabel}</p>;
}
