import { handle, ok } from "@/server/http";
import { glossaryQuerySchema } from "@/lib/validation/library";
import { searchGlossary, glossaryCategoryCounts } from "@/server/queries/library";

/** GET /api/glossary — searchable Arabic-Urdu terminology dictionary (§4).
 *  Filters: q (Arabic/Urdu text, normalised), category (SARF…BALAGHA),
 *  subject + pagination. */
export async function GET(request: Request) {
  return handle(async () => {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = glossaryQuerySchema.parse(params);
    const [result, categories] = await Promise.all([searchGlossary(query), glossaryCategoryCounts()]);
    return ok({
      terms: result.terms,
      categories,
      page: query.page,
      perPage: query.perPage,
      total: result.total,
    });
  });
}
