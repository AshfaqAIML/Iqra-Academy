import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { editionCreateSchema } from "@/lib/validation/content";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/**
 * POST /api/admin/books/editions — configure a book edition (Prompt 6 §3:
 * publisher, volume count, license status, source reference).
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "book.create");
    const body = editionCreateSchema.parse(await readJson(request));

    const book = await prisma.book.findFirst({ where: { id: body.bookId, deletedAt: null } });
    if (!book) throw new ApiError(404, "NOT_FOUND", "کتاب موجود نہیں");

    const dup = await prisma.bookEdition.findUnique({
      where: { bookId_editionLabel: { bookId: body.bookId, editionLabel: body.editionLabel } },
    });
    if (dup) throw new ApiError(409, "EDITION_EXISTS", "یہ ایڈیشن پہلے سے موجود ہے");

    const edition = await prisma.bookEdition.create({ data: body });
    await audit({
      actorId: user.id,
      action: "book.edition.create",
      entityType: "BookEdition",
      entityId: edition.id,
      detail: { bookId: body.bookId, editionLabel: body.editionLabel },
      ip: clientIp(request.headers),
    });
    return ok({ edition }, { status: 201 });
  });
}
