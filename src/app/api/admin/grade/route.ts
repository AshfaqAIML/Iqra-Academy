import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { manualGradeSchema } from "@/lib/validation/assessment";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/**
 * POST /api/admin/grade — teacher grading for RUBRIC answers (exam.grade).
 * Finalises the attempt result once every answer carries a score.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const teacher = await requirePermission(await currentUser(), "exam.grade");
    const body = manualGradeSchema.parse(await readJson(request));

    const answer = await prisma.studentAnswer.findUnique({
      where: { id: body.answerId },
      include: {
        attempt: {
          include: { examination: true, answers: { include: { question: true } } },
        },
      },
    });
    if (!answer) throw new ApiError(404, "NOT_FOUND", "جواب موجود نہیں");

    await prisma.studentAnswer.update({
      where: { id: body.answerId },
      data: { teacherScore: body.teacherScore, teacherFeedbackUr: body.teacherFeedbackUr },
    });

    const attempt = answer.attempt;
    const all = await prisma.studentAnswer.findMany({
      where: { attemptId: attempt.id },
    });
    const total = all.reduce(
      (sum, a) => sum + (a.teacherScore ?? a.autoScore ?? 0),
      0,
    );
    const complete = all.every((a) => a.teacherScore !== null || a.autoScore !== null);

    if (complete && attempt.submittedAt) {
      const passed = total >= attempt.examination.passingScore;
      await prisma.$transaction([
        prisma.studentAttempt.update({
          where: { id: attempt.id },
          data: { status: "GRADED", score: total, passed },
        }),
        prisma.examinationResult.upsert({
          where: { attemptId: attempt.id },
          create: { attemptId: attempt.id, finalScore: total, passed, gradedById: teacher.id },
          update: { finalScore: total, passed, gradedById: teacher.id, gradedAt: new Date() },
        }),
      ]);
    }

    await audit({
      actorId: teacher.id,
      action: "exam.grade.manual",
      entityType: "StudentAnswer",
      entityId: body.answerId,
      detail: { teacherScore: body.teacherScore },
      ip: clientIp(request.headers),
    });
    return ok({ graded: true, complete });
  });
}
