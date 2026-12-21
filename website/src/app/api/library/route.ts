import { handle, ok } from "@/server/http";
import { libraryQuerySchema } from "@/lib/validation/library";
import { listLibraryBooks, libraryFacets } from "@/server/queries/library";

/** GET /api/library — the searchable classical catalogue (Prompt 10 §1).
 *  Filters: q (text), subject, author, period, language, programme, year,
 *  publisher + pagination. */
export async function GET(request: Request) {
  return handle(async () => {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = libraryQuerySchema.parse(params);
    const [result, facets] = await Promise.all([listLibraryBooks(query), libraryFacets()]);
    return ok({
      books: result.books.map((b) => ({
        slug: b.slug,
        titleAr: b.titleAr,
        titleUr: b.titleUr,
        titleEn: b.titleEn,
        author: b.author,
        subject: b.subject,
        originalLanguage: b.originalLanguage,
        historicalPeriodUr: b.historicalPeriodUr,
        copyrightStatus: b.copyrightStatus,
        editions: b._count.editions,
        chapters: b._count.chapters,
        lessons: b._count.lessons,
      })),
      page: query.page,
      perPage: query.perPage,
      total: result.total,
      facets,
    });
  });
}
