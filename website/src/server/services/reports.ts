import "server-only";
import { prisma } from "@/server/db";
import { marksFor } from "@/server/services/exams";

/**
 * Academic examination reports (Prompt 9 §6). All figures are computed from
 * persisted attempts — nothing is estimated or invented. Labels/text are
 * rendered by the (bilingual) UI dictionary; this service returns facts only.
 */

type ReportFilters = {
  examinationId?: string;
  subjectId?: string;
  curriculumProgramId?: string;
  limit?: number;
};

const label = (rate: number) => (rate < 0.4 ? "hard" : rate < 0.7 ? "medium" : "easy");

/** Student-wise results: attempts, best/latest score, pass state. */
async function byStudent(filters: ReportFilters) {
  const attempts = await prisma.studentAttempt.findMany({
    where: {
      ...(filters.examinationId ? { examinationId: filters.examinationId } : {}),
      status: { in: ["SUBMITTED", "GRADED"] },
    },
    include: {
      user: { include: { profile: true } },
      examination: true,
    },
    orderBy: { startedAt: "desc" },
    take: filters.limit ?? 500,
  });
  const map = new Map<
    string,
    {
      userId: string;
      name: string;
      attempts: number;
      bestScore: number | null;
      latestScore: number | null;
      latestPassed: boolean | null;
    }
  >();
  for (const a of attempts) {
    const entry = map.get(a.userId) ?? {
      userId: a.userId,
      name: a.user.profile?.displayName ?? a.user.email,
      attempts: 0,
      bestScore: null,
      latestScore: null,
      latestPassed: null,
    };
    entry.attempts += 1;
    if (a.score !== null) {
      entry.bestScore = Math.max(entry.bestScore ?? 0, a.score);
      if (entry.latestScore === null) {
        entry.latestScore = a.score;
        entry.latestPassed = a.passed;
      }
    }
    map.set(a.userId, entry);
  }
  // distinct examinations each student has a completed attempt on
  const perStudent = new Map<string, Set<string>>();
  for (const a of attempts) {
    const set = perStudent.get(a.userId) ?? new Set<string>();
    set.add(a.examinationId);
    perStudent.set(a.userId, set);
  }
  return [...map.values()].map((e) => ({
    ...e,
    examsTaken: perStudent.get(e.userId)?.size ?? 0,
  }));
}

/** Subject-wise performance: best/average score ratio + pass rate. */
async function bySubject(filters: ReportFilters) {
  const exams = await prisma.examination.findMany({
    where: {
      status: "ACTIVE",
      ...(filters.examinationId ? { id: filters.examinationId } : {}),
      ...(filters.subjectId ? { subjectId: filters.subjectId } : {}),
    },
    include: { subject: true, attempts: { where: { status: { in: ["SUBMITTED", "GRADED"] } } } },
  });
  return exams
    .filter((e) => e.attempts.length > 0)
    .map((e) => {
      const scored = e.attempts.filter((a) => a.score !== null);
      const scores = scored.map((a) => a.score as number);
      const avg = scores.length
        ? Math.round((scores.reduce((x, y) => x + y, 0) / scores.length) * 10) / 10
        : null;
      return {
        examinationId: e.id,
        titleUr: e.titleUr,
        subjectId: e.subjectId,
        subjectNameUr: e.subject?.nameUr ?? null,
        subjectNameEn: e.subject?.nameEn ?? null,
        attemptCount: e.attempts.length,
        averageScore: avg,
        averageRatio: avg !== null ? Math.round((avg / e.totalMarks) * 100) / 100 : null,
        passCount: scored.filter((a) => a.passed).length,
        passRate: scored.length
          ? Math.round((scored.filter((a) => a.passed).length / scored.length) * 100) / 100
          : null,
      };
    });
}

/** Question difficulty statistics + common mistakes (objective questions). */
async function questionStats(filters: ReportFilters) {
  const answers = await prisma.studentAnswer.findMany({
    where: {
      attempt: {
        status: { in: ["SUBMITTED", "GRADED"] },
        ...(filters.examinationId ? { examinationId: filters.examinationId } : {}),
      },
    },
    include: {
      question: { include: { key: true, subject: true, options: true } },
    },
    take: 5000,
  });
  const byQuestion = new Map<
    string,
    {
      questionId: string;
      bodyUr: string;
      type: string;
      difficultyLevel: number;
      subjectNameUr: string | null;
      marks: number;
      scored: number;
      maxScored: number;
      appearances: number;
      wrongAnswers: Map<string, number>;
    }
  >();
  for (const a of answers) {
    const entry = byQuestion.get(a.questionId) ?? {
      questionId: a.questionId,
      bodyUr: a.question.bodyUr,
      type: a.question.type,
      difficultyLevel: a.question.difficultyLevel,
      subjectNameUr: a.question.subject?.nameUr ?? null,
      marks: 1,
      scored: 0,
      maxScored: 0,
      appearances: 0,
      wrongAnswers: new Map<string, number>(),
    };
    entry.appearances += 1;
    const scored = a.autoScore ?? a.teacherScore ?? null;
    if (scored !== null) {
      entry.scored += scored;
      entry.maxScored += Math.max(scored, 1);
    }
    // common wrong answers: objective answer shapes only
    const ans = a.answer as { index?: number; text?: string; indexes?: number[] } | null;
    const key = a.question.key?.correctAnswer as
      | { index?: number; text?: string; indexes?: number[] }
      | null
      | undefined;
    if (ans && scored !== null && scored === 0) {
      if (typeof ans.index === "number" && a.question.options[ans.index]) {
        const opt = a.question.options[ans.index].optionTextUr;
        entry.wrongAnswers.set(opt, (entry.wrongAnswers.get(opt) ?? 0) + 1);
      } else if (typeof ans.text === "string") {
        const t = ans.text.slice(0, 40);
        entry.wrongAnswers.set(t, (entry.wrongAnswers.get(t) ?? 0) + 1);
      }
    }
    if (key && typeof key.index === "number" && scored === null) {
      /* rubric pending — not an objective stat */
    }
    byQuestion.set(a.questionId, entry);
  }
  return [...byQuestion.values()]
    .map((e) => {
      const rate = e.maxScored > 0 ? Math.round((e.scored / e.maxScored) * 100) / 100 : null;
      return {
        questionId: e.questionId,
        bodyUr: e.bodyUr,
        type: e.type,
        difficultyLevel: e.difficultyLevel,
        subjectNameUr: e.subjectNameUr,
        appearances: e.appearances,
        correctRate: rate,
        difficultyLabel: rate !== null ? label(rate) : null,
        commonMistakes: [...e.wrongAnswers.entries()]
          .sort((x, y) => y[1] - x[1])
          .slice(0, 3)
          .map(([answerText, count]) => ({ answerText, count })),
      };
    })
    .sort((a, b) => (a.correctRate ?? 1) - (b.correctRate ?? 1));
}

/** Weak topics + revision recommendations (data-driven, §6). */
async function weakTopics(filters: ReportFilters) {
  const answers = await prisma.studentAnswer.findMany({
    where: {
      attempt: {
        status: { in: ["SUBMITTED", "GRADED"] },
        ...(filters.examinationId ? { examinationId: filters.examinationId } : {}),
      },
      question: {
        ...(filters.subjectId ? { subjectId: filters.subjectId } : {}),
      },
    },
    include: {
      question: { include: { chapter: true, lesson: true } },
    },
    take: 5000,
  });
  const byTopic = new Map<
    string,
    {
      key: string;
      kind: "CHAPTER" | "LESSON" | "OBJECTIVE";
      titleUr: string | null;
      objectiveUr: string | null;
      appearances: number;
      correctRate: number;
    }
  >();
  for (const a of answers) {
    const q = a.question;
    const topics: { key: string; kind: "CHAPTER" | "LESSON" | "OBJECTIVE"; titleUr: string | null; objectiveUr: string | null }[] = [];
    if (q.chapter) {
      topics.push({ key: `chapter:${q.chapterId}`, kind: "CHAPTER", titleUr: q.chapter.titleUr, objectiveUr: null });
    }
    if (q.lesson) {
      topics.push({ key: `lesson:${q.lessonId}`, kind: "LESSON", titleUr: q.lesson.titleUr, objectiveUr: null });
    }
    if (q.learningObjectiveUr) {
      topics.push({ key: `objective:${q.learningObjectiveUr}`, kind: "OBJECTIVE", titleUr: null, objectiveUr: q.learningObjectiveUr });
    }
    const scored = a.autoScore ?? a.teacherScore ?? null;
    for (const t of topics) {
      const e = byTopic.get(t.key) ?? {
        key: t.key,
        kind: t.kind,
        titleUr: t.titleUr,
        objectiveUr: t.objectiveUr,
        appearances: 0,
        correctRate: 0,
      };
      e.appearances += 1;
      if (scored !== null) e.correctRate += scored > 0 ? 1 : 0;
      byTopic.set(t.key, e);
    }
  }
  const weak = [...byTopic.values()]
    .map((e) => ({
      ...e,
      correctRate: e.appearances ? Math.round((e.correctRate / e.appearances) * 100) / 100 : 0,
    }))
    .filter((e) => e.appearances >= 2 && e.correctRate < 0.5)
    .sort((a, b) => a.correctRate - b.correctRate)
    .slice(0, 10);
  // Revision recommendations — the weakest topics first, with concrete targets.
  const recommendations = weak.slice(0, 5).map((w) => ({
    kind: w.kind,
    titleUr: w.titleUr ?? w.objectiveUr,
    correctRate: w.correctRate,
    appearances: w.appearances,
    action: "REVIEW_LESSON",
  }));
  return { weak, recommendations };
}

/** Class-wise performance (per examination): cohort averages + pass rates. */
async function byClass(filters: ReportFilters) {
  const exams = await prisma.examination.findMany({
    where: {
      status: "ACTIVE",
      ...(filters.examinationId ? { id: filters.examinationId } : {}),
    },
    include: {
      attempts: { where: { status: { in: ["SUBMITTED", "GRADED"] } } },
    },
  });
  return exams.map((e) => {
    const scored = e.attempts.filter((a) => a.score !== null);
    const scores = scored.map((a) => a.score as number);
    const avg = scores.length ? Math.round((scores.reduce((x, y) => x + y, 0) / scores.length) * 10) / 10 : null;
    return {
      examinationId: e.id,
      titleUr: e.titleUr,
      totalMarks: e.totalMarks,
      passingScore: e.passingScore,
      attempts: e.attempts.length,
      uniqueStudents: new Set(e.attempts.map((a) => a.userId)).size,
      averageScore: avg,
      passRate: scored.length
        ? Math.round((scored.filter((a) => a.passed).length / scored.length) * 100) / 100
        : null,
    };
  });
}

export async function examReport(filters: ReportFilters = {}) {
  const [students, subjects, questions, topics, classes] = await Promise.all([
    byStudent(filters),
    bySubject(filters),
    questionStats(filters),
    weakTopics(filters),
    byClass(filters),
  ]);
  return { students, subjects, questions, weak: topics.weak, recommendations: topics.recommendations, classes };
}

/** One student's own exam history (§4 attempt history). */
export async function studentExamHistory(userId: string) {
  await import("@/server/services/exams").then((m) => m.expireStaleAttempts(userId));
  const attempts = await prisma.studentAttempt.findMany({
    where: { userId },
    include: {
      examination: {
        include: { subject: true, program: true, chapter: true, lesson: true },
      },
      result: true,
    },
    orderBy: { startedAt: "desc" },
    take: 100,
  });
  return attempts.map((a) => ({
    id: a.id,
    attemptNumber: a.attemptNumber,
    startedAt: a.startedAt.toISOString(),
    submittedAt: a.submittedAt?.toISOString() ?? null,
    status: a.status,
    score: a.score,
    passed: a.passed,
    examination: {
      id: a.examination.id,
      slug: a.examination.slug,
      titleUr: a.examination.titleUr,
      scope: a.examination.scope,
      totalMarks: a.examination.totalMarks,
      passingScore: a.examination.passingScore,
      timeLimitMinutes: a.examination.timeLimitMinutes,
      maxAttempts: a.examination.maxAttempts,
      subjectNameUr: a.examination.subject?.nameUr ?? null,
      subjectNameEn: a.examination.subject?.nameEn ?? null,
      programTitleUr: a.examination.program?.titleUr ?? null,
      programTitleEn: a.examination.program?.titleEn ?? null,
    },
    result: a.result
      ? { finalScore: a.result.finalScore, passed: a.result.passed, gradedAt: a.result.gradedAt.toISOString() }
      : null,
  }));
}

/** Marks key for one exam (used by admin UIs + grading bounds). */
export { marksFor };
