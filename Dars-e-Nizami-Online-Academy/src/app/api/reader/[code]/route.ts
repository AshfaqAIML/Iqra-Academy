import { prisma } from "@/server/db";
import { handle, ok } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";

interface Params {
  params: Promise<{ code: string }>;
}

/**
 * GET /api/reader/[code] — the signed-in reader's private study state for
 * one lesson (Prompt 7 §7): progress, bookmarks, highlights, notes and the
 * last seen block (continue-where-you-stopped). One round trip; anonymous
 * visitors get an empty state and fall back to localStorage.
 */
export async function GET(_request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { code } = await params;

    const lesson = await prisma.lesson.findFirst({
      where: {
        OR: [{ uniqueLessonCode: code.toUpperCase() }, { uniqueLessonCode: code }],
        deletedAt: null,
      },
      select: { id: true },
    });
    if (!lesson) return ok({ lesson: null, progress: null, bookmarks: [], highlights: [], revision: [], notes: [], lastSeenBlock: null });

    const [progress, marks, notes, lastHistory] = await Promise.all([
      prisma.lessonProgress.findUnique({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
        select: { status: true, secondsSpent: true, completedAt: true },
      }),
      prisma.bookmark.findMany({
        where: { userId: user.id, lessonId: lesson.id },
        select: { id: true, kind: true, blockOrderIndex: true, noteUr: true },
      }),
      prisma.personalNote.findMany({
        where: { userId: user.id, lessonId: lesson.id },
        select: { id: true, blockOrderIndex: true, bodyUr: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.learningHistory.findFirst({
        where: { userId: user.id, lessonId: lesson.id },
        orderBy: { openedAt: "desc" },
        select: { lastSeenBlock: true },
      }),
    ]);

    return ok({
      lesson: { id: lesson.id },
      progress,
      bookmarks: marks.filter((m) => m.kind === "BOOKMARK"),
      highlights: marks.filter((m) => m.kind === "HIGHLIGHT"),
      revision: marks.filter((m) => m.kind === "REVISION"), // Prompt 8 §5 — My Revision List
      notes,
      lastSeenBlock: lastHistory?.lastSeenBlock ?? null,
    });
  });
}
