import { prisma } from "@/server/db";
import { handle, ok, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";

interface Params {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/lessons/[id] — a lesson for students: PUBLISHED content only
 * (state machine §4 — drafts are never visible outside staff workflows).
 */
export async function GET(_request: Request, { params }: Params) {
  return handle(async () => {
    await requireUser(await currentUser());
    const { id } = await params;

    const lesson = await prisma.lesson.findFirst({
      where: {
        AND: [
          { OR: [{ id }, { uniqueLessonCode: id.toUpperCase() }] },
          { publicationStatus: "PUBLISHED", deletedAt: null },
        ],
      },
      include: {
        blocks: { orderBy: { orderIndex: "asc" } },
        book: { include: { author: true } },
        references: true,
        videos: true,
      },
    });
    if (!lesson) {
      throw new ApiError(404, "NOT_FOUND", "یہ سبق موجود نہیں یا ابھی شائع نہیں ہوا");
    }
    return ok({ lesson });
  });
}
