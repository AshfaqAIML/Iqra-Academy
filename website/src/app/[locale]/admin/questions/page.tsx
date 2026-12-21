import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { prisma } from "@/server/db";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { QuestionCreateForm } from "@/components/admin/exam/QuestionCreateForm";
import { QuestionReviewForm } from "@/components/admin/exam/QuestionReviewForm";
import { AUTO_GRADED_QUESTION_TYPES, QUESTION_TYPES } from "@/lib/constants/assessment";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.questions" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminQuestionsPage({ params, searchParams }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tQuestions = await getTranslations({ locale, namespace: "admin.questions" });

  // The prisma reads (and the awaited searchParams) are request-time — they
  // render inside a Suspense boundary (Cache Components).
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tQuestions("loading")}
        </div>
      }
    >
      <QuestionBank locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}

type OptionRow = {
  id: string;
  orderIndex: number;
  optionTextUr: string;
  optionTextAr: string | null;
  isCorrect: boolean;
  matchingKey: string | null;
};

type QuestionRow = {
  id: string;
  type: string;
  bodyUr: string;
  bodyAr: string | null;
  difficultyLevel: number;
  gradingMode: string;
  reviewStatus: string;
  learningObjectiveUr: string | null;
  reviewerId: string | null;
  createdAt: Date;
  updatedAt: Date;
  subject: { nameUr: string; nameEn: string } | null;
  book: { titleUr: string; titleEn: string | null } | null;
  chapter: { titleUr: string } | null;
  lesson: { titleUr: string } | null;
  program: { titleUr: string; titleEn: string } | null;
  year: { titleUr: string; titleEn: string | null } | null;
  options: OptionRow[];
  key: { correctAnswer: unknown; explanationUr: string } | null;
};

function one(v: string | string[] | undefined): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v : undefined;
}

async function QuestionBank({
  locale,
  searchParams,
}: {
  locale: AppLocale;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const [t, tCommon, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.questions" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  const subjectId = one(sp.subject);
  const programmeId = one(sp.programme);
  const yearId = one(sp.year);
  const chapterId = one(sp.chapter);
  const lessonId = one(sp.lesson);
  const type = one(sp.type);
  const difficulty = one(sp.difficulty);
  const reviewStatus = one(sp.review);
  const q = one(sp.q);

  const where = {
    ...(subjectId ? { subjectId } : {}),
    ...(programmeId ? { curriculumProgramId: programmeId } : {}),
    ...(yearId ? { academicYearId: yearId } : {}),
    ...(chapterId ? { chapterId } : {}),
    ...(lessonId ? { lessonId } : {}),
    ...(type ? { type } : {}),
    ...(difficulty ? { difficultyLevel: Number(difficulty) } : {}),
    ...(reviewStatus ? { reviewStatus } : {}),
    ...(q ? { bodyUr: { contains: q } } : {}),
  };

  const [questions, subjects, programmes, years, chapters, lessons] = await Promise.all([
    prisma.question.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true, type: true, bodyUr: true, bodyAr: true, difficultyLevel: true,
        gradingMode: true, reviewStatus: true, learningObjectiveUr: true, reviewerId: true,
        createdAt: true, updatedAt: true,
        subject: { select: { nameUr: true, nameEn: true } },
        book: { select: { titleUr: true, titleEn: true } },
        chapter: { select: { titleUr: true } },
        lesson: { select: { titleUr: true } },
        program: { select: { titleUr: true, titleEn: true } },
        year: { select: { titleUr: true, titleEn: true } },
        options: {
          orderBy: { orderIndex: "asc" },
          select: { id: true, orderIndex: true, optionTextUr: true, optionTextAr: true, isCorrect: true, matchingKey: true },
        },
        key: { select: { correctAnswer: true, explanationUr: true } },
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
    prisma.bookChapter.findMany({
      where: { deletedAt: null },
      select: { id: true, orderIndex: true, titleUr: true, book: { select: { titleUr: true } } },
      orderBy: { book: { titleUr: "asc" } },
      take: 500,
    }),
    prisma.lesson.findMany({
      where: { deletedAt: null },
      select: { id: true, titleUr: true, chapterId: true, book: { select: { titleUr: true } } },
      orderBy: { titleUr: "asc" },
      take: 500,
    }),
  ]);

  // reviewerId is a raw FK column (no relation) — resolve names once.
  const reviewerIds = [
    ...new Set(questions.map((question) => question.reviewerId).filter(Boolean) as string[]),
  ];
  const reviewerRows = reviewerIds.length
    ? await prisma.user.findMany({
        where: { id: { in: reviewerIds } },
        select: { id: true, profile: { select: { displayName: true } } },
      })
    : [];

  const books = await prisma.book.findMany({
    where: { deletedAt: null },
    select: {
      id: true, titleUr: true, titleEn: true,
      chapters: { where: { deletedAt: null }, select: { id: true, orderIndex: true, titleUr: true }, orderBy: { orderIndex: "asc" } },
      lessons: { where: { deletedAt: null }, select: { id: true, titleUr: true, chapterId: true }, orderBy: { orderIndex: "asc" } },
    },
    orderBy: { titleUr: "asc" },
  });

  const reviewerName = new Map(reviewerRows.map((u) => [u.id, u.profile?.displayName ?? "—"]));

  const typeLabels = Object.fromEntries(QUESTION_TYPES.map((qt) => [qt, tCommon(`questionTypes.${qt}`)]));
  const difficultyLabels = Object.fromEntries(
    ([1, 2, 3, 4, 5] as const).map((n) => [n, tCommon(`difficultyLevel.${n}`)]),
  ) as Record<number, string>;
  const reviewLabels: Record<string, string> = {
    PENDING: tCommon("questionReview.PENDING"),
    APPROVED: tCommon("questionReview.APPROVED"),
    REJECTED: tCommon("questionReview.REJECTED"),
  };
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  const selectInput =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-sm focus:border-primary focus:outline-none";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("questions") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      {/* filters — a plain GET form: server-rendered filtering, no client JS */}
      <form method="get" className="mb-8 rounded-lg border border-line bg-surface-raised p-4 shadow-card">
        <p className="text-sm font-bold">{t("filters.title")}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.subject")}</span>
            <select name="subject" defaultValue={subjectId ?? ""} className={selectInput}>
              <option value="">{tCommon("allOption")}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{pickName(locale, s)}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.programme")}</span>
            <select name="programme" defaultValue={programmeId ?? ""} className={selectInput}>
              <option value="">{tCommon("allOption")}</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>{pickTitle(locale, p)}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.year")}</span>
            <select name="year" defaultValue={yearId ?? ""} className={selectInput}>
              <option value="">{tCommon("allOption")}</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>{pickTitle(locale, y)}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.chapter")}</span>
            <select name="chapter" defaultValue={chapterId ?? ""} className={selectInput}>
              <option value="">{tCommon("allOption")}</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.book.titleUr} — {c.titleUr}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.lesson")}</span>
            <select name="lesson" defaultValue={lessonId ?? ""} className={selectInput}>
              <option value="">{tCommon("allOption")}</option>
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.book.titleUr} — {l.titleUr}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.type")}</span>
            <select name="type" defaultValue={type ?? ""} className={selectInput}>
              <option value="">{tCommon("allOption")}</option>
              {QUESTION_TYPES.map((qt) => (
                <option key={qt} value={qt}>{typeLabels[qt]}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.difficulty")}</span>
            <select name="difficulty" defaultValue={difficulty ?? ""} className={selectInput}>
              <option value="">{tCommon("allOption")}</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{difficultyLabels[n]}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.reviewStatus")}</span>
            <select name="review" defaultValue={reviewStatus ?? ""} className={selectInput}>
              <option value="">{tCommon("allOption")}</option>
              {Object.entries(reviewLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 sm:col-span-2 lg:col-span-3">
            <span className="block text-xs font-bold text-ink-muted">{t("filters.search")}</span>
            <input
              type="search"
              name="q"
              dir="rtl"
              lang="ur"
              defaultValue={q ?? ""}
              placeholder={t("filters.searchPlaceholder")}
              className={`${selectInput} font-urdu`}
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary-soft"
            >
              {t("filters.apply")}
            </button>
            <a
              href="?"
              className="rounded-md border border-line px-4 py-2 text-sm hover:border-primary/40"
            >
              {t("filters.reset")}
            </a>
          </div>
        </div>
      </form>

      <QuestionCreateForm
        subjects={subjects}
        programmes={programmes}
        years={years}
        books={books}
      />

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("countHeading", { count: questions.length })}
        </h2>

        {questions.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-ink-muted">
            {q || subjectId || programmeId || yearId || chapterId || lessonId || type || difficulty || reviewStatus
              ? t("empty")
              : t("emptyBank")}
          </p>
        ) : (
          <ul className="space-y-3">
            {questions.map((question) => (
              <li
                key={question.id}
                className="rounded-lg border border-line bg-surface-raised shadow-card"
              >
                <details>
                  <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3">
                    <span className="text-xs font-bold text-ink-muted">#{question.difficultyLevel}</span>
                    <span
                      dir="rtl"
                      lang="ur"
                      className="min-w-0 flex-1 basis-64 truncate font-urdu text-base"
                    >
                      {question.bodyUr}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                      {typeLabels[question.type] ?? question.type}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        question.reviewStatus === "APPROVED"
                          ? "bg-success/10 text-success"
                          : question.reviewStatus === "REJECTED"
                            ? "bg-danger/10 text-danger"
                            : "bg-warning/10 text-warning"
                      }`}
                    >
                      {reviewLabels[question.reviewStatus] ?? question.reviewStatus}
                    </span>
                  </summary>

                  <div className="space-y-4 border-t border-line/70 px-4 py-4">
                    {question.bodyAr && (
                      <p dir="rtl" lang="ar" className="font-arabic text-base leading-8">
                        {question.bodyAr}
                      </p>
                    )}

                    <p className="text-sm text-ink-muted">
                      {[
                        question.subject ? pickName(locale, question.subject) : null,
                        question.book ? pickTitle(locale, question.book) : null,
                        question.chapter?.titleUr ?? null,
                        question.lesson?.titleUr ?? null,
                        question.program ? pickTitle(locale, question.program) : null,
                        question.year ? pickTitle(locale, question.year) : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </p>

                    <p className="text-sm">
                      <span className="font-bold">{tCommon("difficultyLabel")}:</span>{" "}
                      {difficultyLabels[question.difficultyLevel]} ·{" "}
                      <span className="font-bold">{tCommon("statusLabel")}:</span>{" "}
                      {question.gradingMode === "RUBRIC"
                        ? tCommon("gradingMode.RUBRIC")
                        : tCommon("gradingMode.AUTO")}
                    </p>

                    {question.learningObjectiveUr && (
                      <p className="text-sm">
                        <span className="font-bold">{t("detail.objective")}:</span>{" "}
                        <span dir="rtl" lang="ur" className="font-urdu">
                          {question.learningObjectiveUr}
                        </span>
                      </p>
                    )}

                    {question.options.length > 0 && (
                      <div>
                        <p className="text-sm font-bold">{t("detail.options")}</p>
                        <ul className="mt-1.5 space-y-1">
                          {question.options.map((o) => (
                            <li key={o.id} className="flex flex-wrap items-center gap-2 text-sm">
                              {question.type === "MATCHING" ? (
                                <span className="rounded bg-surface-alt px-1.5 py-0.5 text-xs font-bold text-ink-muted">
                                  {o.matchingKey === "R" ? t("detail.right") : t("detail.left")}
                                </span>
                              ) : null}
                              <span dir="rtl" lang="ur" className="font-urdu">
                                {o.optionTextUr}
                              </span>
                              {o.optionTextAr && (
                                <span dir="rtl" lang="ar" className="font-arabic text-ink-muted">
                                  {o.optionTextAr}
                                </span>
                              )}
                              {o.isCorrect && (
                                <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-bold text-success">
                                  ✓ {tCommon("correctAnswerLabel")}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <AnswerKeyView question={question} label={t("detail.correctAnswer")} />

                    {question.key && (
                      <div>
                        <p className="text-sm font-bold">
                          {question.gradingMode === "RUBRIC" || !AUTO_GRADED_QUESTION_TYPES.has(question.type)
                            ? t("detail.rubric")
                            : t("detail.explanation")}
                        </p>
                        <p dir="rtl" lang="ur" className="mt-1 font-urdu text-sm leading-7">
                          {question.key.explanationUr}
                        </p>
                      </div>
                    )}

                    <p className="text-xs text-ink-muted">
                      {t("detail.reviewer")}:{" "}
                      {question.reviewerId ? reviewerName.get(question.reviewerId) ?? "—" : t("detail.noReviewer")}{" "}
                      · {t("detail.createdAt")}: {question.createdAt.toLocaleDateString(dateLocale)} ·{" "}
                      {t("detail.updatedAt")}: {question.updatedAt.toLocaleDateString(dateLocale)}
                    </p>

                    <QuestionReviewForm questionId={question.id} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Structured answer key, rendered per the answer-shape protocol. */
function AnswerKeyView({ question, label }: { question: QuestionRow; label: string }) {
  if (!question.key) return null;
  const key = question.key.correctAnswer as
    | { index?: number; indexes?: number[]; text?: string; pairs?: Record<string, string> }
    | null;
  if (!key) return null;

  const optionByIndex = (i: number) => question.options[i];
  const optionById = (id: string) => question.options.find((o) => o.id === id);

  return (
    <div className="rounded-md bg-surface-alt/50 px-3 py-2">
      <p className="text-xs font-bold text-ink-muted">{label}</p>
      <ul className="mt-1 space-y-1 text-sm">
        {typeof key.index === "number" && (
          <li>
            #{key.index + 1} —{" "}
            <span dir="rtl" lang="ur" className="font-urdu">
              {optionByIndex(key.index)?.optionTextUr ?? "—"}
            </span>
          </li>
        )}
        {Array.isArray(key.indexes) &&
          key.indexes.map((i) => (
            <li key={i}>
              #{i + 1} —{" "}
              <span dir="rtl" lang="ur" className="font-urdu">
                {optionByIndex(i)?.optionTextUr ?? "—"}
              </span>
            </li>
          ))}
        {typeof key.text === "string" && (
          <li dir="rtl" lang="ur" className="font-urdu">
            {key.text}
          </li>
        )}
        {key.pairs &&
          Object.entries(key.pairs).map(([left, right]) => (
            <li key={left} className="flex flex-wrap items-center gap-2">
              <span dir="rtl" lang="ur" className="font-urdu">
                {optionById(left)?.optionTextUr ?? left}
              </span>
              <span aria-hidden className="text-ink-muted">↔</span>
              <span dir="rtl" lang="ur" className="font-urdu">
                {optionById(right)?.optionTextUr ?? right}
              </span>
            </li>
          ))}
      </ul>
    </div>
  );
}
