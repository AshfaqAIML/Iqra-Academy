import { handle, ok } from "@/server/http";
import { searchQuerySchema } from "@/lib/validation/library";
import { globalSearch } from "@/server/services/search";

/**
 * GET /api/search — global search across nine resource types (Prompt 10 §5):
 * subjects, books, authors, chapters, lessons, Arabic passages, glossary,
 * references and video resources. Urdu + Arabic queries with normalisation
 * (harakat/alef/yeh folding) while stored originals stay untouched.
 * Filters: type, programme, academic year, subject, book + pagination.
 */
export async function GET(request: Request) {
  return handle(async () => {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = searchQuerySchema.parse(params);
    const results = await globalSearch(query);
    return ok(results);
  });
}
