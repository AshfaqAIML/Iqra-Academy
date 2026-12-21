import "server-only";
import { prisma } from "@/server/db";
import { ApiError } from "@/server/http";
import {
  ATTEMPT_GRACE_SECONDS,
  AUTO_GRADED_QUESTION_TYPES,
  questionMarksFor,
} from "@/lib/constants/assessment";
import { submitAttempt } from "@/server/services/grading";

/**
 * Examination attempt lifecycle (Prompt 9 §4).
 *
 * Answer-shape protocol (client ⇄ server, question.type):
 * - MCQ / TRUE_FALSE .......... { index: number }   (index into options, 0-based)
 * - MULTI_SELECT .............. { indexes: number[] }
 * - FILL_BLANK / TRANSLATION_AR_UR / QURANIC_VOCABULARY ... { text: string }
 * - MATCHING .................. { pairs: Record<leftOptionId, rightOptionId> }
 *   (QuestionOptions carry a role marker in `matchingKey`: "L" left item or
 *   "R" right item — the marker is public; the pairing lives ONLY in the
 *   AnswerKey, which never leaves the server)
 * - all descriptive types ..... free-form { text } / { lines: string[] } —
 *   teacher-graded against the rubric (never auto-graded, §4: no automatic
 *   authoritative grades for complex Arabic, Fiqh or theological answers).
 */

export type QuestionSelection = {
  questionIds?: string[];
  marks?: Record<string, number>;
};

function selectionOf(exam: { questionSelection: unknown }): {
  questionIds: string[];
  marks?: Record<string, number>;
} {
  const sel = (exam.questionSelection as QuestionSelection | null) ?? {};
  return { questionIds: sel.questionIds ?? [], marks: sel.marks };
}

/** Per-question marks for an examination (selection override or even split). */
export function marksFor(exam: { questionSelection: unknown; totalMarks: number }) {
  const { questionIds, marks } = selectionOf(exam);
  return questionMarksFor(questionIds, exam.totalMarks, marks);
}

type QuestionWithSafeOptions = {
  id: string;
  type: string;
  bodyUr: string;
  bodyAr: string | null;
  difficultyLevel: number;
  gradingMode: string;
  learningObjectiveUr: string | null;
  options: {
    id: string;
    orderIndex: number;
    optionTextUr: string;
    optionTextAr: string | null;
    matchingKey: string | null;
  }[];
};

/**
 * Student-safe question payload. The AnswerKey row and option `isCorrect` are
 * stripped server-side — the correct answer must never reach the client
 * before the attempt is submitted.
 */
function safeQuestion(q: {
  id: string;
  type: string;
  bodyUr: string;
  bodyAr: string | null;
  difficultyLevel: number;
  gradingMode: string;
  learningObjectiveUr: string | null;
  options: { id: string; orderIndex: number; optionTextUr: string; optionTextAr: string | null; matchingKey: string | null; isCorrect: boolean }[];
}): QuestionWithSafeOptions {
  return {
    id: q.id,
    type: q.type,
    bodyUr: q.bodyUr,
    bodyAr: q.bodyAr,
    difficultyLevel: q.difficultyLevel,
    gradingMode: q.gradingMode,
    learningObjectiveUr: q.learningObjectiveUr,
    options: q.options.map((o) => ({
      id: o.id,
      orderIndex: o.orderIndex,
      optionTextUr: o.optionTextUr,
      optionTextAr: o.optionTextAr,
      matchingKey: o.matchingKey, // role marker L/R only — never the pairing
    })),
  };
}

/** Attempt view for the client: questions in the attempt's stored order. */
export async function attemptView(attemptId: string) {
  const attempt = await prisma.studentAttempt.findUnique({
    where: { id: attemptId },
    include: {
      examination: true,
      answers: {
        include: {
          question: { include: { options: { orderBy: { orderIndex: "asc" } } } },
        },
      },
    },
  });
  if (!attempt) return null;
  const order = ((attempt.questionOrder as { ids?: string[] } | null)?.ids ??
    selectionOf(attempt.examination).questionIds) as string[];
  const byId = new Map(attempt.answers.map((a) => [a.questionId, a]));
  const ordered = order
    .map((id) => byId.get(id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  return {
    id: attempt.id,
    attemptNumber: attempt.attemptNumber,
    startedAt: attempt.startedAt.toISOString(),
    expiresAt: attempt.expiresAt?.toISOString() ?? null,
    status: attempt.status,
    answers: ordered.map((a) => ({
      questionId: a.questionId,
      answer: a.answer,
      safeQuestion: safeQuestion(a.question),
    })),
  };
}

/** Lazily finalise attempts whose deadline passed — they keep whatever
 *  answers were autosaved (Prompt 9 §4 configurable time limits). */
export async function expireStaleAttempts(userId?: string) {
  const stale = await prisma.studentAttempt.findMany({
    where: {
      status: "IN_PROGRESS",
      expiresAt: { lt: new Date() },
      ...(userId ? { userId } : {}),
    },
    select: { id: true, userId: true },
    take: 50,
  });
  for (const a of stale) {
    await submitAttempt(a.id, a.userId, { expired: true }).catch(() => undefined);
  }
  return stale.length;
}

/**
 * Start (or resume) an attempt. Returns the existing open attempt when there
 * is one — refreshing mid-exam never duplicates attempts — and finalises an
 * expired one first so a new attempt can begin.
 */
export async function startAttempt(userId: string, examinationKey: string) {
  await expireStaleAttempts(userId);

  const exam = await prisma.examination.findFirst({
    where: { OR: [{ id: examinationKey }, { slug: examinationKey }], status: "ACTIVE" },
  });
  if (!exam) throw new ApiError(404, "NOT_FOUND", "امتحان موجود نہیں یا غیر فعال ہے");

  const { questionIds } = selectionOf(exam);
  if (questionIds.length === 0) {
    throw new ApiError(409, "EMPTY_EXAM", "اس امتحان میں سوالات موجود نہیں");
  }

  const bank = await prisma.question.findMany({
    where: { id: { in: questionIds }, reviewStatus: "APPROVED" },
    select: { id: true },
  });
  if (bank.length === 0) {
    throw new ApiError(409, "NO_APPROVED_QUESTIONS", "اس امتحان میں منظور شدہ سوالات موجود نہیں");
  }
  const usable = questionIds.filter((id) => bank.some((b) => b.id === id));

  // Retake policy (§4): count completed attempts against the limit (0 = open).
  if (exam.maxAttempts > 0) {
    const done = await prisma.studentAttempt.count({
      where: {
        userId,
        examinationId: exam.id,
        status: { in: ["SUBMITTED", "GRADED"] },
      },
    });
    if (done >= exam.maxAttempts) {
      throw new ApiError(409, "RETAKE_LIMIT", "اس امتحان کی اجازت شدہ کوششیں مکمل ہو چکی ہیں");
    }
  }

  const open = await prisma.studentAttempt.findFirst({
    where: { userId, examinationId: exam.id, status: "IN_PROGRESS" },
  });
  if (open) {
    const view = await attemptView(open.id);
    return { attempt: view, examination: exam, resumed: true };
  }

  const attemptNumber =
    (await prisma.studentAttempt.count({
      where: { userId, examinationId: exam.id },
    })) + 1;

  // Randomised examination (§4): per-attempt question order snapshot.
  const ordered = [...usable];
  if (exam.shuffleQuestions) {
    for (let i = ordered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
    }
  }

  const expiresAt = new Date(
    Date.now() + (exam.timeLimitMinutes * 60 + ATTEMPT_GRACE_SECONDS) * 1000,
  );

  const created = await prisma.studentAttempt.create({
    data: {
      userId,
      examinationId: exam.id,
      attemptNumber,
      status: "IN_PROGRESS",
      expiresAt,
      questionOrder: { ids: ordered } as never,
      answers: {
        create: ordered.map((questionId) => ({
          questionId,
          answer: undefined,
        })),
      },
    },
  });

  const view = await attemptView(created.id);
  return { attempt: view, examination: exam, resumed: false };
}

/** Autosave answers of the open attempt (§4 saved answers / §8 persistence). */
export async function autosaveAttempt(
  userId: string,
  examinationKey: string,
  answers: { questionId: string; answer: unknown }[],
) {
  const attempt = await prisma.studentAttempt.findFirst({
    where: {
      userId,
      status: "IN_PROGRESS",
      examination: { OR: [{ id: examinationKey }, { slug: examinationKey }] },
    },
  });
  if (!attempt) throw new ApiError(404, "NOT_FOUND", "کوئی جاری کوشش موجود نہیں");
  if (attempt.expiresAt && attempt.expiresAt < new Date()) {
    await submitAttempt(attempt.id, userId, { expired: true });
    throw new ApiError(409, "ATTEMPT_EXPIRED", "وقت مکمل ہو چکا ہے — محفوظ شدہ جوابات کے مطابق نتیجہ بنا دیا گیا ہے");
  }
  for (const a of answers) {
    await prisma.studentAnswer.updateMany({
      where: { attemptId: attempt.id, questionId: a.questionId },
      data: { answer: (a.answer ?? undefined) as never },
    });
  }
  return { saved: answers.length, at: new Date().toISOString() };
}

/** Detailed result feedback for a finished (or partially graded) attempt —
 *  correct answers + explanations are revealed once the attempt is submitted
 *  (§4 detailed feedback / answer explanations). Rubric answers show the
 *  teacher's score/feedback once graded. */
export async function attemptResultView(attemptId: string, userId: string) {
  const attempt = await prisma.studentAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      examination: true,
      answers: {
        include: { question: { include: { options: { orderBy: { orderIndex: "asc" } }, key: true } } },
      },
    },
  });
  if (!attempt) return null;
  if (attempt.status === "IN_PROGRESS") return { id: attempt.id, status: "IN_PROGRESS" as const };
  const marks = marksFor(attempt.examination);
  const order = ((attempt.questionOrder as { ids?: string[] } | null)?.ids ??
    selectionOf(attempt.examination).questionIds) as string[];
  const byId = new Map(attempt.answers.map((a) => [a.questionId, a]));
  const ordered = order.map((id) => byId.get(id)).filter((a): a is NonNullable<typeof a> => Boolean(a));
  return {
    id: attempt.id,
    attemptNumber: attempt.attemptNumber,
    status: attempt.status,
    score: attempt.score,
    passed: attempt.passed,
    totalMarks: attempt.examination.totalMarks,
    passingScore: attempt.examination.passingScore,
    submittedAt: attempt.submittedAt?.toISOString() ?? null,
    perQuestion: ordered.map((a) => {
      const q = a.question;
      const isAuto = !needsRubric(q);
      return {
        answerId: a.id,
        questionId: q.id,
        type: q.type,
        bodyUr: q.bodyUr,
        bodyAr: q.bodyAr,
        learningObjectiveUr: q.learningObjectiveUr,
        marks: marks[q.id] ?? 1,
        studentAnswer: a.answer,
        options: q.options.map((o) => ({
          orderIndex: o.orderIndex,
          optionTextUr: o.optionTextUr,
          optionTextAr: o.optionTextAr,
          matchingKey: o.matchingKey,
        })),
        autoScore: a.autoScore,
        teacherScore: a.teacherScore,
        teacherFeedbackUr: a.teacherFeedbackUr ?? null,
        // revealed after submission — the attempt is over
        correctAnswer: q.key?.correctAnswer ?? null,
        explanationUr: q.key?.explanationUr ?? null,
        gradingMode: isAuto ? "AUTO" : "RUBRIC",
      };
    }),
  };
}

function needsRubric(q: { type: string; gradingMode: string }) {
  return q.gradingMode === "RUBRIC" || !AUTO_GRADED_QUESTION_TYPES.has(q.type);
}
