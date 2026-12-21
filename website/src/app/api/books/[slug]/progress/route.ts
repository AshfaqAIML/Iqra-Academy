import { prisma } from "@/server/db";
import { handle, ok } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";

interface Params {
  params: Promise<{ slug: string }>;
}

/**
 * GET /api/books/[slug]/progress — the signed-in student's study state for
 * a whole book (Prompt 7 §5): completed lessons, total published lessons
 * and the last lesson they were reading (continue where you stopped).
 */
export async function GET(_request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { slug } = await params;

    const book = await prisma.book.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!book) return ok({ book: null, completedCodes: [], total: 0, lastLessonCode: null });

    const [lessons, completed, lastHistory] = await Promise.all([
      prisma.lesson.findMany({
        where: { bookId: book.id, publicationStatus: "PUBLISHED", deletedAt: null },
        select: { id: true, uniqueLessonCode: true },
      }),
      prisma.lessonProgress.findMany({
        where: {
          userId: user.id,
          status: "COMPLETED",
          lesson: { bookId: book.id, publicationStatus: "PUBLISHED", deletedAt: null },
        },
        select: { lesson: { select: { uniqueLessonCode: true } } },
      }),
      prisma.learningHistory.findFirst({
        where: { userId: user.id, lesson: { bookId: book.id, publicationStatus: "PUBLISHED", deletedAt: null } },
        orderBy: { openedAt: "desc" },
        select: { lesson: { select: { uniqueLessonCode: true, titleUr: true } } },
      }),
    ]);

    return ok({
      book: { id: book.id },
      completedCodes: completed.map((c) => c.lesson.uniqueLessonCode),
      total: lessons.length,
      lastLessonCode: lastHistory?.lesson.uniqueLessonCode ?? null,
      lastLessonTitleUr: lastHistory?.lesson.titleUr ?? null,
    });
  });
}
