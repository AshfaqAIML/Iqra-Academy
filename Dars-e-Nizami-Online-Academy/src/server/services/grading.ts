import "server-only";
import { prisma } from "@/server/db";
import { ApiError } from "@/server/http";
import { AUTO_GRADED_QUESTION_TYPES } from "@/lib/constants/assessment";
import { normalizeUrduArabic } from "@/lib/arabic";
import { marksFor } from "@/server/services/exams";
import { maybeIssueCertificateForAttempt } from "@/server/services/certificates";

/**
 * Assessment grading service (Prompt 9 §4).
 * - AUTO-graded types are scored on submission (objective questions).
 * - RUBRIC types await teacher grading (exam.grade) before the attempt
 *   finalises — no automatic authoritative grades for complex Arabic, Fiqh
 *   or theological answers.
 * - The attempt finalises (status GRADED + ExaminationResult) once every
 *   answer has a score; a passed qualifying attempt may issue a platform
 *   learning-completion certificate (§7, certificates service).
 */

function gradeAuto(
  question: { type: string; gradingMode: string },
  answerKey: { correctAnswer: unknown } | null,
  answer: unknown,
  maxScore: number,
): number {
  if (answer === undefined || answer === null) return 0;
  if (question.type === "MCQ" || question.type === "TRUE_FALSE") {
    const correct = (answerKey?.correctAnswer as { index?: number })?.index;
    const given = (answer as { index?: number })?.index;
    return given !== undefined && given === correct ? maxScore : 0;
  }
  if (question.type === "MULTI_SELECT") {
    const correct = new Set(((answerKey?.correctAnswer as { indexes?: number[] })?.indexes ?? []) as number[]);
    const given = new Set(((answer as { indexes?: number[] })?.indexes ?? []) as number[]);
    if (correct.size === 0) return 0;
    let hits = 0;
    for (const c of correct) if (given.has(c)) hits++;
    for (const g of given) if (!correct.has(g)) hits--;
    return Math.max(0, Math.round((hits / correct.size) * maxScore));
  }
  if (question.type === "FILL_BLANK" || question.type === "TRANSLATION_AR_UR" || question.type === "QURANIC_VOCABULARY") {
    // text answers compared after Arabic/Urdu normalisation
    const correct = normalizeUrduArabic(String((answerKey?.correctAnswer as { text?: string })?.text ?? ""));
    const given = normalizeUrduArabic(String((answer as { text?: string })?.text ?? ""));
    return correct && given === correct ? maxScore : 0;
  }
  if (question.type === "MATCHING") {
    const correct = (answerKey?.correctAnswer as { pairs?: Record<string, string> } | null)?.pairs ?? {};
    const given = (answer as { pairs?: Record<string, string> } | null)?.pairs ?? {};
    const keys = Object.keys(correct);
    if (keys.length === 0) return 0;
    let hits = 0;
    for (const k of keys) if (given[k] === correct[k]) hits++;
    return Math.round((hits / keys.length) * maxScore);
  }
  return 0;
}

function needsRubric(q: { type: string; gradingMode: string }) {
  return q.gradingMode === "RUBRIC" || !AUTO_GRADED_QUESTION_TYPES.has(q.type);
}

/** Write the attempt's final result (idempotent) + auto-certificate (§7). */
async function finaliseAttempt(
  attemptId: string,
  gradedById?: string,
) {
  const attempt = await prisma.studentAttempt.findUniqueOrThrow({
    where: { id: attemptId },
    include: {
      examination: true,
      answers: { include: { question: { include: { key: true } } } },
    },
  });
  const marks = marksFor(attempt.examination);
  let total = 0;
  let pending = false;
  for (const sa of attempt.answers) {
    const scored = sa.autoScore ?? sa.teacherScore ?? null;
    if (scored !== null) {
      total += scored;
    } else {
      pending = true; // an unscored answer (auto or rubric) blocks finalisation
    }
  }
  if (pending) {
    await prisma.studentAttempt.update({
      where: { id: attemptId },
      data: { status: "SUBMITTED", score: null, passed: null },
    });
    return { status: "SUBMITTED", score: null, passed: null };
  }
  const passed = total >= attempt.examination.passingScore;
  await prisma.studentAttempt.update({
    where: { id: attemptId },
    data: { status: "GRADED", score: total, passed, submittedAt: attempt.submittedAt ?? new Date() },
  });
  await prisma.examinationResult.upsert({
    where: { attemptId },
    create: {
      attemptId,
      finalScore: total,
      passed,
      ...(gradedById ? { gradedById } : {}),
    },
    update: {
      finalScore: total,
      passed,
      gradedAt: new Date(),
      ...(gradedById ? { gradedById } : {}),
    },
  });
  if (passed) {
    await maybeIssueCertificateForAttempt(attempt).catch(() => undefined);
  }
  return { status: "GRADED", score: total, passed };
}

/**
 * Submit an attempt: grade AUTO answers immediately. When no RUBRIC items
 * remain the attempt finalises at once; otherwise it stays SUBMITTED until
 * the teacher grades the descriptive answers.
 */
export async function submitAttempt(
  attemptId: string,
  userId: string,
  opts: { expired?: boolean } = {},
): Promise<{
  status: string;
  score: number | null;
  passed: boolean | null;
  totalPossible: number;
}> {
  const attempt = await prisma.studentAttempt.findFirst({
    where: { id: attemptId, userId },
    include: { examination: true },
  });
  if (!attempt) throw new ApiError(404, "NOT_FOUND", "کوشش موجود نہیں");
  if (attempt.submittedAt) {
    // already submitted — return current state
    const answers = await prisma.studentAnswer.findMany({ where: { attemptId } });
    const score = answers.reduce((t, a) => t + (a.autoScore ?? a.teacherScore ?? 0), 0);
    return {
      status: attempt.status,
      score: attempt.score ?? score,
      passed: attempt.passed,
      totalPossible: Object.values(marksFor(attempt.examination)).reduce((a, b) => a + b, 0),
    };
  }
  if (attempt.examination.status !== "ACTIVE") {
    throw new ApiError(409, "EXAM_INACTIVE", "امتحان غیر فعال ہے");
  }

  const answers = await prisma.studentAnswer.findMany({
    where: { attemptId },
    include: { question: { include: { key: true } } },
  });
  const marks = marksFor(attempt.examination);
  let totalPossible = 0;
  for (const sa of answers) {
    const max = marks[sa.questionId] ?? 1;
    totalPossible += max;
    if (needsRubric(sa.question)) {
      await prisma.studentAnswer.update({
        where: { id: sa.id },
        data: { autoScore: null },
      });
    } else {
      const score = gradeAuto(sa.question, sa.question.key, sa.answer, max);
      await prisma.studentAnswer.update({
        where: { id: sa.id },
        data: { autoScore: score },
      });
    }
  }

  await prisma.studentAttempt.update({
    where: { id: attemptId },
    data: { submittedAt: new Date(), status: "SUBMITTED", score: null, passed: null },
  });

  const final = await finaliseAttempt(attemptId);
  return {
    status: final.status,
    score: final.score,
    passed: final.passed,
    totalPossible,
    ...(opts.expired ? { expired: true } : {}),
  };
}

/** Teacher grades one descriptive answer (§4); finalises when complete. */
export async function gradeRubricAnswer(
  answerId: string,
  teacherId: string,
  teacherScore: number,
  teacherFeedbackUr?: string,
) {
  const sa = await prisma.studentAnswer.findUnique({
    where: { id: answerId },
    include: { attempt: { include: { examination: true } } },
  });
  if (!sa) throw new ApiError(404, "NOT_FOUND", "جواب موجود نہیں");
  if (sa.attempt.status !== "SUBMITTED") {
    throw new ApiError(409, "NOT_SUBMITTED", "یہ کوشش زیرِ التوا نہیں — تصحیح ممکن نہیں");
  }
  const marks = marksFor(sa.attempt.examination);
  const max = marks[sa.questionId] ?? 1;
  if (teacherScore > max) {
    throw new ApiError(400, "SCORE_EXCEEDS_MARKS", `نمبر ${max} سے زیادہ نہیں ہو سکتے`);
  }
  await prisma.studentAnswer.update({
    where: { id: answerId },
    data: { teacherScore, ...(teacherFeedbackUr ? { teacherFeedbackUr } : {}) },
  });
  const final = await finaliseAttempt(sa.attemptId, teacherId);
  return { answerId, teacherScore, max, attempt: final };
}
