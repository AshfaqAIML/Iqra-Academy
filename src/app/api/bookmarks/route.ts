import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { bookmarkUpsertSchema } from "@/lib/validation/learning";

/** Bookmarks — ownership-scoped like notes. */
export async function GET(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { skip, take, page } = pagination(new URL(request.url));
    const [total, bookmarks] = await Promise.all([
      prisma.bookmark.count({ where: { userId: user.id } }),
      prisma.bookmark.findMany({
        where: { userId: user.id },
        include: { lesson: { select: { titleUr: true, uniqueLessonCode: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
    ]);
    return ok({ bookmarks, page, total, pages: Math.ceil(total / take) });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = bookmarkUpsertSchema.parse(await readJson(request));

    const lesson = await prisma.lesson.findFirst({
      where: { id: body.lessonId, deletedAt: null },
    });
    if (!lesson) throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");

    const bookmark = await prisma.bookmark.upsert({
      where: {
        userId_lessonId_blockOrderIndex_kind: {
          userId: user.id,
          lessonId: body.lessonId,
          blockOrderIndex: body.blockOrderIndex,
          kind: body.kind,
        },
      },
      create: {
        userId: user.id,
        lessonId: body.lessonId,
        blockOrderIndex: body.blockOrderIndex,
        kind: body.kind,
        noteUr: body.noteUr,
      },
      update: { noteUr: body.noteUr },
    });
    return ok({ bookmark }, { status: 201 });
  });
}

export async function DELETE(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) throw new ApiError(400, "MISSING_ID", "نشانی کی id ضروری ہے");

    const existing = await prisma.bookmark.findFirst({ where: { id, userId: user.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "نشانی موجود نہیں");

    await prisma.bookmark.delete({ where: { id } });
    return ok({ deleted: true });
  });
}
