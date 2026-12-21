import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { noteUpsertSchema } from "@/lib/validation/learning";

/**
 * Personal notes — strictly ownership-scoped: every query includes
 * `userId: user.id` (privacy model, DB doc §7). No path enumerates another
 * student's notes.
 */
export async function GET(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { skip, take, page } = pagination(new URL(request.url));
    const [total, notes] = await Promise.all([
      prisma.personalNote.count({ where: { userId: user.id } }),
      prisma.personalNote.findMany({
        where: { userId: user.id },
        include: { lesson: { select: { titleUr: true, uniqueLessonCode: true } } },
        orderBy: { updatedAt: "desc" },
        skip,
        take,
      }),
    ]);
    return ok({ notes, page, total, pages: Math.ceil(total / take) });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = noteUpsertSchema.parse(await readJson(request));

    const lesson = await prisma.lesson.findFirst({
      where: { id: body.lessonId, deletedAt: null },
    });
    if (!lesson) throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");

    const note = await prisma.personalNote.create({
      data: {
        userId: user.id,
        lessonId: body.lessonId,
        blockOrderIndex: body.blockOrderIndex,
        bodyUr: body.bodyUr,
      },
    });
    return ok({ note }, { status: 201 });
  });
}

/** DELETE /api/notes?id= — remove one of the user's OWN notes. */
export async function DELETE(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new ApiError(400, "MISSING_ID", "نوٹ کی id ضروری ہے");

    const existing = await prisma.personalNote.findFirst({ where: { id, userId: user.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "نوٹ موجود نہیں");

    await prisma.personalNote.delete({ where: { id } });
    return ok({ deleted: true });
  });
}
