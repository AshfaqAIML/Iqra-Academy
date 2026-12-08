import "server-only";
import { prisma } from "@/server/db";
import { AUTO_GRADED_QUESTION_TYPES } from "@/lib/constants/assessment";
import { normalizeUrduArabic } from "@/lib/arabic";

/**
 * Assessment grading service. AUTO-graded types are scored on submission;
 * RUBRIC types await teacher grading (exam.grade permission) before the
 * attempt finalises.
 */
function gradeAuto(
  question: { type: string; gradingMode: string },
  answerKey: { correctAnswer: unknown } | null,
  answer: unknown,
  maxScore: number,
): number {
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
    const correct = (answerKey?.correctAnswer as { pairs?: Record<string, string> })?.pairs ?? {};
    const given = (answer as { pairs?: Record<string, string> })?.pairs ?? {};
    const keys = Object.keys(correct);
    if (keys.length === 0) return 0;
    let hits = 0;
    for (const k of keys) if (given[k] === correct[k]) hits++;
    return Math.round((hits / keys.length) * maxScore);
  }
  return 0;
}

/**
 * Submit an attempt: grade AUTO answers immediately, mark the attempt
 * SUBMITTED (or GRADED when no rubric items remain) and write the result
 * only once all answers are scored.
 */
export async function submitAttempt(attemptId: string, userId: string): Promise<{
  status: string;
  autoScore: number;
  totalPossible: number;
  passed: boolean | null;
}> {
  const attempt = await prisma.studentAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      examination: true,
      answers: { include: { question: { include: { key: true } } } },
    },
  });
  if (!attempt) throw new Error("attempt not found");
  if (attempt.submittedAt) throw new Error("attempt already submitted");
  if (attempt.userId !== userId) throw new Error("not owner");
  if (attempt.examination.status !== "ACTIVE") throw new Error("examination not active");

  let autoTotal = 0;
  let totalPossible = 0;
  let rubricPending = false;

  for (const sa of attempt.answers) {
    const max = 1; // per-question marks: 1 for now (weights arrive with exam configuration)
    totalPossible += max;
    const needsRubric =
      sa.question.gradingMode === "RUBRIC" || !AUTO_GRADED_QUESTION_TYPES.has(sa.question.type);
    if (needsRubric) {
      rubricPending = true;
      await prisma.studentAnswer.update({
        where: { id: sa.id },
        data: { autoScore: null },
      });
    } else {
      const score = gradeAuto(sa.question, sa.question.key, sa.answer, max);
      autoTotal += score;
      await prisma.studentAnswer.update({
        where: { id: sa.id },
        data: { autoScore: score },
      });
    }
  }

  const status = rubricPending ? "SUBMITTED" : "GRADED";
  await prisma.studentAttempt.update({
    where: { id: attempt.id },
    data: { submittedAt: new Date(), status, score: rubricPending ? null : autoTotal, passed: rubricPending ? null : autoTotal >= attempt.examination.passingScore },
  });

  if (!rubricPending) {
    await prisma.examinationResult.upsert({
      where: { attemptId: attempt.id },
      create: {
        attemptId: attempt.id,
        finalScore: autoTotal,
        passed: autoTotal >= attempt.examination.passingScore,
      },
      update: { finalScore: autoTotal, passed: autoTotal >= attempt.examination.passingScore, gradedAt: new Date() },
    });
  }

  return { status, autoScore: autoTotal, totalPossible, passed: rubricPending ? null : autoTotal >= attempt.examination.passingScore };
}
