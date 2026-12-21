import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { lessonCreateSchema } from "@/lib/validation/content";
import { createLesson, writeLessonBlocks, validateBlockPairs } from "@/server/services/lessons";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/lessons — all lessons with workflow status (staff only). */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "lesson.update");
    const { skip, take, page } = pagination(new URL(request.url));
    const [total, lessons] = await Promise.all([
      prisma.lesson.count({ where: { deletedAt: null } }),
      prisma.lesson.findMany({
        where: { deletedAt: null },
        include: {
          subject: { select: { nameUr: true } },
          book: { select: { titleUr: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
    ]);
    return ok({ lessons, page, total, pages: Math.ceil(total / take) });
  });
}

/**
 * POST /api/admin/lessons — create a draft lesson and (optionally) write its
 * typed blocks. Arabic passages and their Urdu translations are paired at
 * the data level (ArabicPassage ↔ UrduTranslation).
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "lesson.create");
    const body = lessonCreateSchema.parse(await readJson(request));

    const book = await prisma.book.findFirst({ where: { id: body.bookId, deletedAt: null } });
    if (!book) throw new ApiError(404, "NOT_FOUND", "کتاب موجود نہیں");
    if (book.subjectId !== body.subjectId) {
      throw new ApiError(400, "SUBJECT_MISMATCH", "سبق کا علم کتاب کے علم سے میل نہیں کھاتا");
    }

    // Validate pairing before ANY write (no dangling lesson rows on bad input).
    validateBlockPairs(body.blocks);

    const lesson = await createLesson({
      uniqueLessonCode: body.uniqueLessonCode,
      bookId: body.bookId,
      chapterId: body.chapterId,
      moduleId: body.moduleId,
      subjectId: body.subjectId,
      orderIndex: body.orderIndex,
      titleUr: body.titleUr,
      estimatedDurationMinutes: body.estimatedDurationMinutes,
      learningObjectivesUr: body.learningObjectivesUr,
      authorId: user.id,
    });

    let lessonVersion = 1;
    if (body.blocks.length > 0) {
      const result = await writeLessonBlocks(lesson.id, body.blocks, user.id);
      lessonVersion = result.lessonVersion;
    }

    await audit({
      actorId: user.id,
      action: "lesson.create",
      entityType: "Lesson",
      entityId: lesson.id,
      detail: { uniqueLessonCode: body.uniqueLessonCode },
      ip: clientIp(request.headers),
    });

    return ok({ lesson, lessonVersion }, { status: 201 });
  });
}
