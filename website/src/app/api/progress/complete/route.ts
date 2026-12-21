import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { lessonCompleteSchema, lessonProgressSchema } from "@/lib/validation/learning";

/**
 * POST /api/progress/complete — explicit lesson completion only
 * (DATABASE_ARCHITECTURE §1.3). Chapter rollups are updated in the same
 * transaction.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = lessonCompleteSchema.parse(await readJson(request));

    const lesson = await prisma.lesson.findFirst({
      where: { id: body.lessonId, publicationStatus: "PUBLISHED", deletedAt: null },
    });
    if (!lesson) throw new ApiError(404, "NOT_FOUND", "شائع شدہ سبق موجود نہیں");

    const seconds = body.secondsSpent ?? 0;
    const chapterResult = await prisma.$transaction(async (tx) => {
      await tx.lessonProgress.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
        create: {
          userId: user.id,
          lessonId: lesson.id,
          status: "COMPLETED",
          secondsSpent: seconds,
          completedExplicitly: true,
          completedAt: new Date(),
        },
        update: {
          status: "COMPLETED",
          secondsSpent: { increment: seconds },
          completedExplicitly: true,
          completedAt: new Date(),
        },
      });

      // chapter roll-up (persisted, not recomputed — DB doc §5). Where an
      // ACTIVE chapter examination is configured, it must be passed before
      // the chapter can be marked COMPLETED (Prompt 8 §4).
      if (!lesson.chapterId) return { status: null, requiresAssessment: null };
      const siblings = await tx.lesson.count({
        where: { chapterId: lesson.chapterId, publicationStatus: "PUBLISHED" },
      });
      const done = await tx.lessonProgress.count({
        where: {
          userId: user.id,
          status: "COMPLETED",
          lesson: { chapterId: lesson.chapterId, publicationStatus: "PUBLISHED" },
        },
      });

      let requiresAssessment: string | null = null;
      if (done >= siblings && siblings > 0) {
        const gate = await prisma.examination.findFirst({
          where: { status: "ACTIVE", scope: "CHAPTER", chapterId: lesson.chapterId },
          select: { id: true, titleUr: true },
        });
        if (gate) {
          const passed = await tx.studentAttempt.findFirst({
            where: { userId: user.id, examinationId: gate.id, passed: true },
          });
          if (!passed) requiresAssessment = gate.titleUr;
        }
      }

      const status = requiresAssessment ? "IN_PROGRESS" : done >= siblings ? "COMPLETED" : "IN_PROGRESS";
      await tx.chapterProgress.upsert({
        where: { userId_bookChapterId: { userId: user.id, bookChapterId: lesson.chapterId } },
        create: {
          userId: user.id,
          bookChapterId: lesson.chapterId,
          status,
          lessonsCompleted: done,
        },
        update: {
          status,
          lessonsCompleted: done,
        },
      });
      return { status, requiresAssessment };
    });

    return ok({ completed: true, chapter: chapterResult });
  });
}

/** PUT /api/progress/complete — record reading progress (not completion). */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = lessonProgressSchema.parse(await readJson(request));

    const lesson = await prisma.lesson.findFirst({
      where: { id: body.lessonId, deletedAt: null },
    });
    if (!lesson) throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");

    const [progress] = await prisma.$transaction([
      prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
        create: {
          userId: user.id,
          lessonId: lesson.id,
          status: "IN_PROGRESS",
          secondsSpent: body.secondsSpent,
        },
        update: { status: "IN_PROGRESS", secondsSpent: { increment: body.secondsSpent } },
      }),
      prisma.learningHistory.create({
        data: {
          userId: user.id,
          lessonId: lesson.id,
          lastSeenBlock: body.lastSeenBlock,
          secondsSpent: body.secondsSpent,
        },
      }),
    ]);
    return ok({ progress });
  });
}
