import { prisma } from "@/server/db";
import { handle, ok, pagination } from "@/server/http";
import { normalizeUrduArabic } from "@/lib/arabic";

/**
 * GET /api/search?q= — public catalogue search with Arabic/Urdu
 * normalisation (diacritics-stripped, alef/yaa/taa variants unified) against
 * the normalised columns; originals are never modified. Only PUBLISHED
 * lessons are searchable.
 */
export async function GET(request: Request) {
  return handle(async () => {
    const url = new URL(request.url);
    const q = normalizeUrduArabic(url.searchParams.get("q") ?? "");
    const { take, page } = pagination(url, 10, 50);
    if (!q) {
      return ok({ results: [], page, total: 0, query: "" });
    }

    const raw = url.searchParams.get("q") ?? "";
    const [books, subjects, lessons, glossary] = await Promise.all([
      prisma.book.findMany({
        where: { deletedAt: null, searchTextNormalized: { contains: q } },
        select: { id: true, slug: true, titleAr: true, titleUr: true, author: { select: { nameUr: true } }, subject: { select: { nameUr: true, slug: true } } },
        take,
        orderBy: [{ titleUr: "asc" }],
      }),
      prisma.subject.findMany({
        where: {
          deletedAt: null,
          OR: [
            { nameUr: { contains: raw } },
            { nameAr: { contains: raw } },
            { nameEn: { contains: raw, mode: "insensitive" } },
          ],
        },
        select: { id: true, slug: true, nameUr: true, nameEn: true },
        take,
      }),
      prisma.lesson.findMany({
        where: { deletedAt: null, publicationStatus: "PUBLISHED", searchTextNormalized: { contains: q } },
        select: { id: true, uniqueLessonCode: true, titleUr: true, book: { select: { titleUr: true } }, subject: { select: { nameUr: true } } },
        take,
      }),
      prisma.glossaryEntry.findMany({
        where: { searchTextNormalized: { contains: q } },
        select: { id: true, termAr: true, urduMeaning: true, subject: { select: { nameUr: true } } },
        take,
      }),
    ]);

    return ok({
      query: url.searchParams.get("q"),
      page,
      results: {
        books: books.map((b) => ({ type: "book", id: b.id, slug: b.slug, titleAr: b.titleAr, titleUr: b.titleUr, author: b.author?.nameUr, subject: b.subject?.nameUr })),
        subjects: subjects.map((s) => ({ type: "subject", id: s.id, slug: s.slug, nameUr: s.nameUr, nameEn: s.nameEn })),
        lessons: lessons.map((l) => ({ type: "lesson", id: l.id, code: l.uniqueLessonCode, titleUr: l.titleUr, book: l.book?.titleUr, subject: l.subject?.nameUr })),
        glossary: glossary.map((g) => ({ type: "glossary", id: g.id, termAr: g.termAr, urduMeaning: g.urduMeaning, subject: g.subject?.nameUr })),
      },
      total: books.length + subjects.length + lessons.length + glossary.length,
    });
  });
}
