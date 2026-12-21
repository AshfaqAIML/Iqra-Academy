import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { vocabularyUpsertSchema } from "@/lib/validation/learning";

/**
 * Arabic vocabulary notebook (Prompt 8 §6) — strictly ownership-scoped:
 * every query carries `userId: user.id` (privacy model, DB doc §7).
 */
export async function GET(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const url = new URL(request.url);
    const { skip, take, page } = pagination(url);
    const lessonId = url.searchParams.get("lessonId");

    const where = { userId: user.id, ...(lessonId ? { sourceLessonId: lessonId } : {}) };
    const [total, vocabulary] = await Promise.all([
      prisma.savedVocabulary.count({ where }),
      prisma.savedVocabulary.findMany({
        where,
        include: {
          sourceLesson: { select: { titleUr: true, uniqueLessonCode: true } },
        },
        orderBy: { updatedAt: "desc" },
        skip,
        take,
      }),
    ]);
    return ok({ vocabulary, page, total, pages: Math.ceil(total / take) });
  });
}

/** POST /api/vocabulary — save a difficult Arabic word with its meanings. */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = vocabularyUpsertSchema.parse(await readJson(request));

    if (body.sourceLessonId) {
      const lesson = await prisma.lesson.findFirst({
        where: { id: body.sourceLessonId, deletedAt: null },
      });
      if (!lesson) throw new ApiError(404, "NOT_FOUND", "مآخذ سبق موجود نہیں");
    }

    const entry = await prisma.savedVocabulary.create({
      data: {
        userId: user.id,
        wordAr: body.wordAr,
        meaningUr: body.meaningUr,
        meaningEn: body.meaningEn || null,
        rootLetters: body.rootLetters || null,
        grammaticalCategory: body.grammaticalCategory || null,
        sourceLessonId: body.sourceLessonId ?? null,
        glossaryEntryId: body.glossaryEntryId ?? null,
        personalNoteUr: body.personalNoteUr || null,
      },
      include: { sourceLesson: { select: { titleUr: true, uniqueLessonCode: true } } },
    });
    return ok({ entry }, { status: 201 });
  });
}

/** PUT /api/vocabulary?id= — edit one of the user's OWN saved words. */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new ApiError(400, "MISSING_ID", "لفظ کی id ضروری ہے");

    const existing = await prisma.savedVocabulary.findFirst({ where: { id, userId: user.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "محفوظ لفظ موجود نہیں");

    const body = vocabularyUpsertSchema.parse(await readJson(request));
    if (body.sourceLessonId) {
      const lesson = await prisma.lesson.findFirst({ where: { id: body.sourceLessonId, deletedAt: null } });
      if (!lesson) throw new ApiError(404, "NOT_FOUND", "مآخذ سبق موجود نہیں");
    }

    const entry = await prisma.savedVocabulary.update({
      where: { id },
      data: {
        wordAr: body.wordAr,
        meaningUr: body.meaningUr,
        meaningEn: body.meaningEn || null,
        rootLetters: body.rootLetters || null,
        grammaticalCategory: body.grammaticalCategory || null,
        sourceLessonId: body.sourceLessonId ?? null,
        personalNoteUr: body.personalNoteUr || null,
      },
      include: { sourceLesson: { select: { titleUr: true, uniqueLessonCode: true } } },
    });
    return ok({ entry });
  });
}

/** DELETE /api/vocabulary?id= — remove one of the user's OWN saved words. */
export async function DELETE(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new ApiError(400, "MISSING_ID", "لفظ کی id ضروری ہے");

    const existing = await prisma.savedVocabulary.findFirst({ where: { id, userId: user.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "محفوظ لفظ موجود نہیں");

    await prisma.savedVocabulary.delete({ where: { id } });
    return ok({ deleted: true });
  });
}
