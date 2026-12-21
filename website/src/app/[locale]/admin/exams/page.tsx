import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { prisma } from "@/server/db";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DataTable } from "@/components/ui/DataTable";
import { ExamBuilderForm, type PickableQuestion } from "@/components/admin/exam/ExamBuilderForm";
import { ExamStatusForm } from "@/components/admin/exam/ExamStatusForm";
import { EXAMINATION_SCOPES, EXAMINATION_STATUSES } from "@/lib/constants/assessment";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.exams" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminExamsPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tExams = await getTranslations({ locale, namespace: "admin.exams" });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tExams("loading")}
        </div>
      }
    >
      <ExamsSection locale={locale} />
    </Suspense>
  );
}

async function ExamsSection({ locale }: { locale: AppLocale }) {
  const [t, tCommon, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.exams" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  const [exams, approvedQuestions, subjects, programmes, years, books] = await Promise.all([
    prisma.examination.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        subject: { select: { nameUr: true, nameEn: true } },
        program: { select: { titleUr: true, titleEn: true } },
        _count: { select: { attempts: true } },
      },
    }),
    prisma.question.findMany({
      where: { reviewStatus: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: {
        id: true,
        bodyUr: true,
        type: true,
        difficultyLevel: true,
        subject: { select: { nameUr: true, nameEn: true } },
        chapter: { select: { titleUr: true } },
      },
    }),
    prisma.subject.findMany({
      where: { deletedAt: null },
      select: { id: true, nameUr: true, nameEn: true },
      orderBy: { nameUr: "asc" },
    }),
    prisma.curriculumProgram.findMany({
      where: { deletedAt: null },
      select: { id: true, titleUr: true, titleEn: true },
      orderBy: { titleUr: "asc" },
    }),
    prisma.academicYear.findMany({
      select: { id: true, titleUr: true, titleEn: true, programId: true },
      orderBy: [{ programId: "asc" }, { yearNumber: "asc" }],
    }),
    prisma.book.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        titleUr: true,
        titleEn: true,
        chapters: {
          where: { deletedAt: null },
          select: { id: true, orderIndex: true, titleUr: true },
          orderBy: { orderIndex: "asc" },
        },
        lessons: {
          where: { deletedAt: null },
          select: { id: true, titleUr: true, chapterId: true },
          orderBy: { orderIndex: "asc" },
        },
        modules: {
          where: { deletedAt: null },
          select: { id: true, titleUr: true },
          orderBy: { orderIndex: "asc" },
        },
      },
      orderBy: { titleUr: "asc" },
    }),
  ]);

  const pickerQuestions: PickableQuestion[] = approvedQuestions.map((q) => ({
    id: q.id,
    bodyUr: q.bodyUr,
    type: q.type,
    difficultyLevel: q.difficultyLevel,
    subjectName: q.subject ? pickName(locale, q.subject) : null,
    chapterTitle: q.chapter?.titleUr ?? null,
  }));

  const scopeLabels = Object.fromEntries(
    EXAMINATION_SCOPES.map((s) => [s, tCommon(`examScope.${s}`)]),
  ) as Record<string, string>;
  const statusLabels = Object.fromEntries(
    EXAMINATION_STATUSES.map((s) => [s, tCommon(`examStatus.${s}`)]),
  ) as Record<string, string>;

  const questionCount = (selection: unknown): number => {
    const sel = (selection as { questionIds?: string[] } | null) ?? {};
    return Array.isArray(sel.questionIds) ? sel.questionIds.length : 0;
  };

  const statusColors: Record<string, string> = {
    DRAFT: "bg-surface-alt text-ink-muted",
    ACTIVE: "bg-success/10 text-success",
    ARCHIVED: "bg-warning/10 text-warning",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("exams") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      <ExamBuilderForm
        approvedQuestions={pickerQuestions}
        subjects={subjects}
        programmes={programmes}
        years={years}
        books={books}
      />

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("countHeading", { count: exams.length })}
        </h2>
        {exams.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-ink-muted">
            {t("empty")}
          </p>
        ) : (
          <DataTable
            caption={t("listCaption")}
            columns={[
              { key: "exam", header: t("columns.exam") },
              { key: "scope", header: t("columns.scope") },
              { key: "subject", header: t("columns.subject") },
              { key: "time", header: t("columns.time") },
              { key: "marks", header: t("columns.marks") },
              { key: "attempts", header: t("columns.attempts") },
              { key: "questions", header: t("columns.questions") },
              { key: "status", header: t("columns.status") },
            ]}
            rows={exams.map((e) => ({
              exam: (
                <div>
                  <span dir="rtl" lang="ur" className="font-urdu font-bold">
                    {e.titleUr}
                  </span>
                  <span dir="ltr" className="mt-0.5 block font-latin text-xs text-ink-muted">
                    {e.slug ?? t("noSlug")}
                  </span>
                </div>
              ),
              scope: (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                  {scopeLabels[e.scope] ?? e.scope}
                </span>
              ),
              subject: (
                <span>
                  {e.subject ? pickName(locale, e.subject) : e.program ? pickTitle(locale, e.program) : "—"}
                </span>
              ),
              time: t("minutesShort", { minutes: e.timeLimitMinutes }),
              marks: (
                <span className="tabular-nums">
                  {e.totalMarks} · {t("passingShort", { score: e.passingScore })}
                </span>
              ),
              attempts: (
                <span className="tabular-nums">
                  {t("attemptsUsed", { count: e._count.attempts })}
                </span>
              ),
              questions: <span className="tabular-nums">{t("questionsCount", { count: questionCount(e.questionSelection) })}</span>,
              status: (
                <div className="space-y-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusColors[e.status] ?? "bg-surface-alt text-ink-muted"}`}
                  >
                    {statusLabels[e.status] ?? e.status}
                  </span>
                  <ExamStatusForm examId={e.id} status={e.status} />
                </div>
              ),
            }))}
          />
        )}
      </section>
    </div>
  );
}
