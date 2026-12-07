import { prisma } from "@/server/db";
import { handle, ok } from "@/server/http";

interface Params {
  params: Promise<{ slug: string }>;
}

/**
 * GET /api/books/[slug]/search?q=… — search inside a book's published
 * lessons (Prompt 7 §5). Public like the library itself; matches the
 * app-maintained normalized search column; returns the matching lesson and
 * a short excerpt.
 */
export async function GET(request: Request, { params }: Params) {
  return handle(async () => {
    const { slug } = await params;
    const q = (new URL(request.url).searchParams.get("q") ?? "").trim();
    if (q.length < 2) return ok({ results: [], query: q });

    const book = await prisma.book.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!book) return ok({ results: [], query: q });

    const needle = q.replace(/[%_\\]/g, " "); // wildcard-free substring match
    const lessons = await prisma.lesson.findMany({
      where: {
        bookId: book.id,
        publicationStatus: "PUBLISHED",
        deletedAt: null,
        searchTextNormalized: { contains: needle },
      },
      select: {
        id: true,
        uniqueLessonCode: true,
        titleUr: true,
        orderIndex: true,
        searchTextNormalized: true,
        chapter: { select: { titleUr: true } },
      },
      orderBy: { orderIndex: "asc" },
      take: 30,
    });

    const results = lessons.map((l) => {
      const hay = (l.searchTextNormalized ?? "").normalize("NFC");
      const idx = needle.normalize("NFC");
      const pos = hay.indexOf(idx);
      const start = Math.max(0, pos - 40);
      const excerpt =
        pos >= 0
          ? (start > 0 ? "…" : "") + hay.slice(start, pos + needle.length + 60) + (pos + needle.length + 60 < hay.length ? "…" : "")
          : hay.slice(0, 100);
      return {
        uniqueLessonCode: l.uniqueLessonCode,
        titleUr: l.titleUr,
        chapterTitleUr: l.chapter?.titleUr ?? null,
        excerpt,
      };
    });

    return ok({ results, query: q });
  });
}
