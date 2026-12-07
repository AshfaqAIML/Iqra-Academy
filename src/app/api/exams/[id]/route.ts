import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { rateLimit, clientIp } from "@/server/rate-limit";
import { audit } from "@/server/audit";
import { Prisma } from "@/generated/prisma/client";

interface Params {
  params: Promise<{ id: string }>;
}

/** GET /api/exams/[id] — an ACTIVE examination with the student's OWN attempts. */
export async function GET(_request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { id } = await params;

    const exam = await prisma.examination.findFirst({
      where: { id, status: "ACTIVE" },
      include: {
        attempts: {
          where: { userId: user.id }, // own attempts only — never other students'
          orderBy: { startedAt: "desc" },
        },
      },
    });
    if (!exam) throw new ApiError(404, "NOT_FOUND", "امتحان موجود نہیں یا غیر فعال ہے");
    return ok({ exam });
  });
}

/**
 * POST /api/exams/[id] — start an attempt: questions resolve from the exam's
 * selection; StudentAnswers are pre-created; the answer KEY is never sent to
 * the client. One open attempt per student per exam.
 */
export async function POST(request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { id } = await params;

    const limit = rateLimit(`attempt:${user.id}`, 20, 3600);
    if (!limit.allowed) {
      throw new ApiError(429, "RATE_LIMITED", "بہت زیادہ کوششیں — ایک گھنٹے بعد کوشش کیجیے");
    }

    const exam = await prisma.examination.findFirst({ where: { id, status: "ACTIVE" } });
    if (!exam) throw new ApiError(404, "NOT_FOUND", "امتحان موجود نہیں یا غیر فعال ہے");

    const selection = (exam.questionSelection as { questionIds?: string[] } | null)?.questionIds ?? [];
    if (selection.length === 0) {
      throw new ApiError(409, "EMPTY_EXAM", "اس امتحان میں سوالات موجود نہیں");
    }

    const openAttempt = await prisma.studentAttempt.findFirst({
      where: { userId: user.id, examinationId: exam.id, status: "IN_PROGRESS" },
    });
    if (openAttempt) {
      throw new ApiError(409, "ATTEMPT_OPEN", "آپ کی ایک کوشش پہلے سے جاری ہے — پہلے مکمل کیجیے");
    }

    const attemptNumber =
      (await prisma.studentAttempt.count({ where: { userId: user.id, examinationId: exam.id } })) + 1;

    const attempt = await prisma.$transaction(async (tx) => {
      const created = await tx.studentAttempt.create({
        data: {
          userId: user.id,
          examinationId: exam.id,
          attemptNumber,
          status: "IN_PROGRESS",
        },
      });
      const questions = await tx.question.findMany({
        where: { id: { in: selection }, reviewStatus: { not: "REJECTED" } },
        include: { options: { orderBy: { orderIndex: "asc" } } },
      });
      for (const q of questions) {
        await tx.studentAnswer.create({
          data: { attemptId: created.id, questionId: q.id, answer: Prisma.DbNull },
        });
      }
      return { ...created, questions };
    });

    await audit({
      actorId: user.id,
      action: "exam.attempt.start",
      entityType: "StudentAttempt",
      entityId: attempt.id,
      ip: clientIp(request.headers),
    });

    return ok({ attempt }, { status: 201 });
  });
}

/**
 * PUT /api/exams/[id] — submit the open attempt: answers in the body
 * ({ answers: [{ questionId, answer }] }), auto-graded immediately.
 */
export async function PUT(request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { id } = await params;
    const { attemptSubmitSchema } = await import("@/lib/validation/assessment");
    const { submitAttempt } = await import("@/server/services/grading");
    const body = attemptSubmitSchema.parse(await readJson(request));

    const attempt = await prisma.studentAttempt.findFirst({
      where: { examinationId: id, userId: user.id, status: "IN_PROGRESS" },
    });
    if (!attempt) {
      throw new ApiError(404, "NOT_FOUND", "کوئی جاری کوشش موجود نہیں");
    }

    for (const a of body.answers) {
      await prisma.studentAnswer.updateMany({
        where: { attemptId: attempt.id, questionId: a.questionId },
        data: { answer: a.answer as never },
      });
    }

    const result = await submitAttempt(attempt.id, user.id);
    return ok(result);
  });
}
