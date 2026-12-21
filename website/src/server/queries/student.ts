import "server-only";
import { cacheLife } from "next/cache";
import { prisma } from "@/server/db";
import { programmeSlug } from "@/server/queries/catalog";

/**
 * Personalised student queries (Prompt 8). Deliberately NOT `"use cache"`:
 * every function reads the caller's private study data — request-scoped only,
 * never cached (privacy model, DATABASE_ARCHITECTURE §7).
 */

const DAY_MS = 24 * 60 * 60 * 1000;

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Consecutive study days ending today (grace: yesterday counts until midnight). */
export function streakFromDays(days: string[]): number {
  const set = new Set(days);
  const today = new Date();
  const todayKey = dayKey(today);
  let cursor = set.has(todayKey)
    ? today
    : new Date(today.getTime() - DAY_MS); // not studied today yet — yesterday keeps the streak alive
  let streak = 0;
  while (set.has(dayKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - DAY_MS);
  }
  return streak;
}

/** Programme picker options for registration / enrolment / profile forms. */
export async function programmeOptions() {
  "use cache"; // public catalogue data — safe to cache
  cacheLife("hours");
  const programs = await prisma.curriculumProgram.findMany({
    where: { deletedAt: null },
    include: { years: { orderBy: { yearNumber: "asc" }, select: { yearNumber: true, titleUr: true } } },
    orderBy: [{ familyKey: "asc" }, { variantKey: "asc" }],
  });
  return programs.map((p) => ({
    id: p.id,
    slug: programmeSlug(p.familyKey, p.variantKey),
    titleUr: p.titleUr,
    durationYears: p.durationYears,
    recognitionStatusUr: p.recognitionStatusUr,
    years: p.years.map((y) => ({ number: y.yearNumber, titleUr: y.titleUr })),
  }));
}

/** Published lesson options (vocabulary source picker). */
export async function lessonOptions() {
  "use cache"; // public catalogue data — safe to cache
  cacheLife("hours");
  return prisma.lesson.findMany({
    where: { publicationStatus: "PUBLISHED", deletedAt: null },
    select: { id: true, titleUr: true, uniqueLessonCode: true, book: { select: { titleUr: true } } },
    orderBy: [{ bookId: "asc" }, { orderIndex: "asc" }],
  });
}

/** The student's active study goal + computed planner statistics. */
export async function myGoal(userId: string) {
  const now = new Date();
  const todayKey = dayKey(now);
  const weekAgo = new Date(now.getTime() - 6 * DAY_MS); // last 7 days including today

  const [goal, completions, historyAgg] = await Promise.all([
    prisma.studyGoal.findFirst({ where: { userId, active: true }, orderBy: { createdAt: "desc" } }),
    prisma.lessonProgress.findMany({
      where: { userId, status: "COMPLETED", completedAt: { not: null } },
      select: { completedAt: true, secondsSpent: true },
    }),
    prisma.learningHistory.aggregate({
      where: { userId, openedAt: { gte: weekAgo } },
      _sum: { secondsSpent: true },
      _count: { _all: true },
    }),
  ]);

  const completedDays = completions.map((c) => (c.completedAt ? dayKey(c.completedAt) : "")).filter(Boolean);
  const todayCompleted = completedDays.filter((d) => d === todayKey).length;
  const weekCompleted = completions.filter((c) => c.completedAt && c.completedAt >= weekAgo).length;
  const streak = streakFromDays(completedDays);
  const totalSeconds = completions.reduce((n, c) => n + c.secondsSpent, 0);

  // keep the stored streak current without inventing activity
  if (goal && goal.streakDays !== streak) {
    await prisma.studyGoal.update({ where: { id: goal.id }, data: { streakDays: streak } }).catch(() => {});
  }

  return {
    goal,
    streak,
    todayCompleted,
    weekCompleted,
    totalCompleted: completions.length,
    totalMinutes: Math.round(totalSeconds / 60),
    weekSessions: historyAgg._count._all,
  };
}

/** Paginated bookmarks of one kind (or all kinds) — ownership-scoped. */
export async function myBookmarks(
  userId: string,
  opts: { kind?: string; page?: number; limit?: number } = {},
) {
  const page = Math.max(1, opts.page ?? 1);
  const limit = Math.min(100, Math.max(1, opts.limit ?? 20));
  const where = { userId, ...(opts.kind ? { kind: opts.kind } : {}) };
  const [total, rows] = await Promise.all([
    prisma.bookmark.count({ where }),
    prisma.bookmark.findMany({
      where,
      include: { lesson: { select: { titleUr: true, uniqueLessonCode: true, book: { select: { titleUr: true } } } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

/** Paginated personal notes. */
export async function myNotes(userId: string, page = 1, limit = 20) {
  const [total, rows] = await Promise.all([
    prisma.personalNote.count({ where: { userId } }),
    prisma.personalNote.findMany({
      where: { userId },
      include: { lesson: { select: { titleUr: true, uniqueLessonCode: true } } },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

/** Paginated reading history (latest first). */
export async function myHistory(userId: string, page = 1, limit = 20) {
  const [total, rows] = await Promise.all([
    prisma.learningHistory.count({ where: { userId } }),
    prisma.learningHistory.findMany({
      where: { userId },
      include: { lesson: { select: { titleUr: true, uniqueLessonCode: true, book: { select: { titleUr: true } } } } },
      orderBy: { openedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

/** Paginated completed lessons. */
export async function myCompletedLessons(userId: string, page = 1, limit = 20) {
  const [total, rows] = await Promise.all([
    prisma.lessonProgress.count({ where: { userId, status: "COMPLETED" } }),
    prisma.lessonProgress.findMany({
      where: { userId, status: "COMPLETED" },
      include: {
        lesson: {
          select: {
            titleUr: true,
            uniqueLessonCode: true,
            estimatedDurationMinutes: true,
            subject: { select: { nameUr: true, slug: true } },
            book: { select: { titleUr: true, slug: true } },
          },
        },
      },
      orderBy: { completedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

/** Paginated saved vocabulary. */
export async function myVocabulary(userId: string, page = 1, limit = 20) {
  const [total, rows] = await Promise.all([
    prisma.savedVocabulary.count({ where: { userId } }),
    prisma.savedVocabulary.findMany({
      where: { userId },
      include: {
        sourceLesson: { select: { titleUr: true, uniqueLessonCode: true } },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

/** Study library hub counters (Prompt 8 §5). */
export async function studyLibraryCounts(userId: string) {
  const [bookmarks, highlights, revision, notes, vocabulary, completed, history] = await Promise.all([
    prisma.bookmark.count({ where: { userId, kind: "BOOKMARK" } }),
    prisma.bookmark.count({ where: { userId, kind: "HIGHLIGHT" } }),
    prisma.bookmark.count({ where: { userId, kind: "REVISION" } }),
    prisma.personalNote.count({ where: { userId } }),
    prisma.savedVocabulary.count({ where: { userId } }),
    prisma.lessonProgress.count({ where: { userId, status: "COMPLETED" } }),
    prisma.learningHistory.count({ where: { userId } }),
  ]);
  return { bookmarks, highlights, revision, notes, vocabulary, completed, history };
}

/** Active examinations relevant to a set of year book ids, subjects and lessons. */
async function upcomingExams(userId: string, year: { id: string; subjectIds: string[]; bookIds: string[]; lessonIds: string[] }) {
  const exams = await prisma.examination.findMany({
    where: {
      status: "ACTIVE",
      OR: [
        { academicYearId: year.id },
        { subjectId: { in: year.subjectIds } },
        { bookId: { in: year.bookIds } },
        { lessonId: { in: year.lessonIds } },
        { scope: "FINAL", curriculumProgramId: null },
      ],
    },
    select: {
      id: true,
      titleUr: true,
      scope: true,
      timeLimitMinutes: true,
      totalMarks: true,
      passingScore: true,
      retakePolicyUr: true,
      lesson: { select: { uniqueLessonCode: true } },
      book: { select: { slug: true } },
      attempts: {
        where: { userId },
        select: { status: true, score: true, passed: true, submittedAt: true },
        orderBy: { attemptNumber: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "asc" },
    take: 6,
  });
  return exams.map((e) => ({ ...e, lastAttempt: e.attempts[0] ?? null, attempts: undefined }));
}

/**
 * The complete personalised dashboard payload (Prompt 8 §3–4): programme →
 * year → subject → book → chapter → lesson rollups, activity, exams and goals.
 */
export async function studentOverview(userId: string) {
  const [user, enrollments, goalStats] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        profile: {
          select: { displayName: true, preferredLanguage: true, theme: true, readingMode: true },
        },
        studentProfile: { select: { defaultProgramId: true, studyPreferencesUr: true } },
      },
    }),
    prisma.enrollment.findMany({
      where: { userId },
      include: {
        program: {
          select: {
            id: true,
            familyKey: true,
            variantKey: true,
            titleUr: true,
            durationYears: true,
            recognitionStatusUr: true,
            years: { select: { yearNumber: true, titleUr: true }, orderBy: { yearNumber: "asc" } },
          },
        },
      },
      orderBy: [{ status: "asc" }, { enrolledAt: "desc" }],
    }),
    myGoal(userId),
  ]);

  const activeEnrollments = enrollments.filter((e) => e.status === "ACTIVE");
  const primary =
    activeEnrollments.find((e) => e.program.id === user?.studentProfile?.defaultProgramId) ??
    activeEnrollments[0] ??
    null;

  // No active programme — an honest, empty but complete dashboard.
  if (!user || !primary) {
    return {
      user,
      enrollments,
      primary: null,
      year: null,
      subjects: [],
      overall: { completed: 0, total: 0, pct: 0 },
      completedChapters: [],
      inProgress: [],
      nextLesson: null,
      continueLearning: null,
      recentLessons: [],
      recentBookmarks: [],
      recentNotes: [],
      exams: [],
      goal: goalStats,
    };
  }

  const yearNumber = Math.min(primary.startYearNumber, primary.program.durationYears);
  const yearRow = primary.program.years.find((y) => y.yearNumber === yearNumber) ?? null;

  const mappings = await prisma.programSubjectMapping.findMany({
    where: { academicYear: { programId: primary.program.id, yearNumber } },
    include: {
      subject: { select: { id: true, nameUr: true, slug: true } },
      bookMappings: { include: { book: { select: { id: true, slug: true, titleUr: true } } }, orderBy: { orderIndex: "asc" } },
    },
    orderBy: { sortOrder: "asc" },
  });

  const yearBookIds = [...new Set(mappings.flatMap((m) => m.bookMappings.map((b) => b.book.id)))];
  const subjectIds = mappings.map((m) => m.subject.id);
  const academicYearId = await yearIdOf(primary.program.id, yearNumber);

  const [yearLessons, progressRows, chapterRows, historyRows, bookmarkRows, noteRows] =
    await Promise.all([
      prisma.lesson.findMany({
        where: { bookId: { in: yearBookIds }, publicationStatus: "PUBLISHED", deletedAt: null },
        select: {
          id: true,
          titleUr: true,
          uniqueLessonCode: true,
          bookId: true,
          chapterId: true,
          subjectId: true,
          orderIndex: true,
          estimatedDurationMinutes: true,
          book: { select: { titleUr: true, slug: true } },
        },
        orderBy: [{ bookId: "asc" }, { orderIndex: "asc" }],
      }),
      prisma.lessonProgress.findMany({
        where: { userId, lesson: { bookId: { in: yearBookIds } } },
        include: { lesson: { select: { titleUr: true, uniqueLessonCode: true, bookId: true, orderIndex: true, book: { select: { titleUr: true } } } } },
      }),
      prisma.chapterProgress.findMany({
        where: { userId, bookChapter: { book: { id: { in: yearBookIds } } } },
        include: { bookChapter: { select: { titleUr: true, book: { select: { titleUr: true, slug: true } } } } },
      }),
      prisma.learningHistory.findMany({
        where: { userId, lesson: { bookId: { in: yearBookIds } } },
        include: { lesson: { select: { titleUr: true, uniqueLessonCode: true, book: { select: { titleUr: true } } } } },
        orderBy: { openedAt: "desc" },
        take: 24,
      }),
      prisma.bookmark.findMany({
        where: { userId, kind: { in: ["BOOKMARK", "HIGHLIGHT"] } },
        include: { lesson: { select: { titleUr: true, uniqueLessonCode: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.personalNote.findMany({
        where: { userId },
        include: { lesson: { select: { titleUr: true, uniqueLessonCode: true } } },
        orderBy: { updatedAt: "desc" },
        take: 5,
      }),
    ]);
  const examRows = await upcomingExams(userId, {
    id: academicYearId,
    subjectIds,
    bookIds: yearBookIds,
    lessonIds: yearLessons.map((l) => l.id),
  });

  const completedIds = new Set(progressRows.filter((p) => p.status === "COMPLETED").map((p) => p.lessonId));
  const inProgressRows = progressRows.filter((p) => p.status !== "COMPLETED" && p.status === "IN_PROGRESS");

  // subject-wise rollup (with honest assessment gating where configured)
  const subjectExamGates = new Map(
    (await prisma.examination.findMany({
      where: { status: "ACTIVE", scope: { in: ["SUBJECT", "BOOK", "CHAPTER"] }, OR: [{ subjectId: { in: subjectIds } }, { bookId: { in: yearBookIds } }] },
      select: { id: true, subjectId: true, bookId: true },
    })).map((e) => [e.subjectId ?? e.bookId ?? "", e.id]),
  );
  const passedExamIds = new Set(
    (await prisma.studentAttempt.findMany({
      where: { userId, passed: true, examination: { status: "ACTIVE" } },
      select: { examinationId: true },
    })).map((a) => a.examinationId),
  );

  const subjects = mappings.map((m) => {
    const bookIds = m.bookMappings.map((b) => b.book.id);
    const lessons = yearLessons.filter((l) => bookIds.includes(l.bookId));
    const done = lessons.filter((l) => completedIds.has(l.id)).length;
    const allDone = lessons.length > 0 && done === lessons.length;
    const gateExam = [...subjectExamGates.entries()].find(([key]) => bookIds.includes(key) || key === m.subject.id);
    const gated = allDone && gateExam ? !passedExamIds.has(gateExam[1]) : false;
    return {
      id: m.subject.id,
      nameUr: m.subject.nameUr,
      slug: m.subject.slug,
      learningHours: m.learningHours,
      assessmentRequirementsUr: m.assessmentRequirementsUr,
      total: lessons.length,
      completed: done,
      pct: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
      status: gated ? "ASSESSMENT_PENDING" : allDone ? "COMPLETED" : done > 0 ? "IN_PROGRESS" : "NOT_STARTED",
    };
  });

  const nextLesson =
    yearLessons.find((l) => !progressRows.some((p) => p.lessonId === l.id)) ?? null;

  const continueLearning: (typeof historyRows)[number] | null = historyRows[0] ?? null;
  const seen = new Set<string>();
  const recentLessons = historyRows.filter((h) => (seen.has(h.lessonId) ? false : seen.add(h.lessonId))).slice(0, 5);

  return {
    user,
    enrollments,
    primary: {
      enrollment: primary,
      programmeUrl: `/programmes/${programmeSlug(primary.program.familyKey, primary.program.variantKey)}`,
    },
    year: yearRow ? { number: yearNumber, ...yearRow } : null,
    subjects,
    overall: {
      completed: completedIds.size,
      total: yearLessons.length,
      pct: yearLessons.length ? Math.round((completedIds.size / yearLessons.length) * 100) : 0,
    },
    completedChapters: chapterRows
      .filter((c) => c.status === "COMPLETED")
      .map((c) => ({ id: c.id, titleUr: c.bookChapter.titleUr, bookUr: c.bookChapter.book.titleUr })),
    inProgress: inProgressRows.map((p) => ({
      lessonId: p.lessonId,
      titleUr: p.lesson.titleUr,
      code: p.lesson.uniqueLessonCode,
      bookUr: p.lesson.book.titleUr,
      secondsSpent: p.secondsSpent,
      updatedAt: p.updatedAt,
    })),
    nextLesson,
    continueLearning,
    recentLessons,
    recentBookmarks: bookmarkRows,
    recentNotes: noteRows,
    exams: examRows,
    goal: goalStats,
  };
}

async function yearIdOf(programId: string, yearNumber: number): Promise<string> {
  const year = await prisma.academicYear.findUnique({
    where: { programId_yearNumber: { programId, yearNumber } },
    select: { id: true },
  });
  return year?.id ?? "";
}

/** Teacher-facing summary (Prompt 8 §8) — progress only, never private notes. */
export async function teacherStudentSummary(studentId: string) {
  const [user, enrollments, counts] = await Promise.all([
    prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        email: true,
        status: true,
        profile: { select: { displayName: true } },
        lessonProgress: { where: { status: "COMPLETED" }, select: { id: true, completedAt: true } },
      },
    }),
    prisma.enrollment.findMany({
      where: { userId: studentId },
      include: { program: { select: { titleUr: true, familyKey: true, variantKey: true } } },
    }),
    studyLibraryCounts(studentId),
  ]);
  if (!user) return null;
  return {
    student: { id: user.id, email: user.email, displayName: user.profile?.displayName ?? user.email, status: user.status },
    enrollments: enrollments.map((e) => ({
      programme: e.program.titleUr,
      startYearNumber: e.startYearNumber,
      status: e.status,
      enrolledAt: e.enrolledAt,
    })),
    completedLessons: user.lessonProgress.length,
    lastCompletedAt: user.lessonProgress.reduce<Date | null>(
      (latest, p) => (!latest || (p.completedAt && p.completedAt > latest) ? p.completedAt ?? latest : latest),
      null,
    ),
    counts, // bookmarks/notes/vocabulary counts only — contents stay private
  };
}
