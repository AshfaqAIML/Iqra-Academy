import { handle, ok } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import {
  productionOverview,
  bookProductionReport,
  lessonQualityReport,
} from "@/server/queries/production";

/**
 * GET /api/admin/production — Prompt 12 production engine report.
 *  - no params: per-book production overview
 *  - ?book=slug: chapter-level Part 7 completeness report for one book
 *  - ?book=slug&quality=1: adds the per-lesson quality-gate report
 * Staff only (lesson.update permission).
 */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "lesson.update");
    const url = new URL(request.url);
    const bookSlug = url.searchParams.get("book");

    if (!bookSlug) {
      const overview = await productionOverview();
      return ok({
        books: overview,
        totals: overview.reduce(
          (acc, b) => ({
            books: acc.books + 1,
            chapters: acc.chapters + b.chapters,
            requiredTopics: acc.requiredTopics + b.requiredTopics,
            coveredTopics: acc.coveredTopics + b.coveredTopics,
            missingTopics: acc.missingTopics + b.missingTopics,
            lessonsProduced: acc.lessonsProduced + b.lessonsProduced,
            lessonsPublished: acc.lessonsPublished + b.lessonsPublished,
            lessonsUnderReview: acc.lessonsUnderReview + b.lessonsUnderReview,
            chaptersComplete: acc.chaptersComplete + b.chaptersComplete,
          }),
          {
            books: 0,
            chapters: 0,
            requiredTopics: 0,
            coveredTopics: 0,
            missingTopics: 0,
            lessonsProduced: 0,
            lessonsPublished: 0,
            lessonsUnderReview: 0,
            chaptersComplete: 0,
          },
        ),
      });
    }

    const report = await bookProductionReport(bookSlug);
    if (!report) return ok({ error: "BOOK_NOT_FOUND" }, { status: 404 });
    const quality = url.searchParams.get("quality")
      ? await lessonQualityReport(report.book.id)
      : null;
    return ok({ report, quality });
  });
}
