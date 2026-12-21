import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { programBookMappingSchema } from "@/lib/validation/curriculum";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/**
 * POST /api/admin/curriculum/mappings/book — THE shared-book rule
 * (Prompt 3 §2): prescribe a GLOBAL book on a programme-year's subject
 * mapping, with mapping-owned chapter coverage. Two programmes can prescribe
 * the same book with different chapters/lessons/objectives — the book
 * catalogue row is never duplicated.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.update");
    const body = programBookMappingSchema.parse(await readJson(request));

    const mapping = await prisma.programSubjectMapping.findUnique({
      where: { id: body.subjectMappingId },
    });
    if (!mapping) throw new ApiError(404, "NOT_FOUND", "میپنگ موجود نہیں");
    const book = await prisma.book.findFirst({ where: { id: body.bookId, deletedAt: null } });
    if (!book) throw new ApiError(404, "NOT_FOUND", "کتاب موجود نہیں");

    // every chapter must belong to THIS book — no cross-book contamination
    const chapters = body.chapterIds.length
      ? await prisma.bookChapter.findMany({
          where: { id: { in: body.chapterIds }, bookId: body.bookId, deletedAt: null },
        })
      : [];
    if (chapters.length !== body.chapterIds.length) {
      throw new ApiError(
        400,
        "CHAPTER_BOOK_MISMATCH",
        "منتخب ابواب اِسی کتاب سے تعلق نہیں رکھتے",
      );
    }

    const bookMapping = await prisma.$transaction(async (tx) => {
      const created = await tx.programBookMapping.create({
        data: {
          subjectMappingId: body.subjectMappingId,
          bookId: body.bookId,
          isPrimary: body.isPrimary,
          orderIndex: body.orderIndex,
          objectivesUr: body.objectivesUr,
        },
      });
      for (let i = 0; i < chapters.length; i++) {
        await tx.mappedChapter.create({
          data: {
            bookMappingId: created.id,
            bookChapterId: chapters[i].id,
            orderIndex: i + 1,
            lessonsPolicyUr: body.lessonsPolicyUr,
          },
        });
      }
      return created;
    });

    await audit({
      actorId: user.id,
      action: "curriculum.mapping.book.create",
      entityType: "ProgramBookMapping",
      entityId: bookMapping.id,
      detail: {
        bookId: body.bookId,
        subjectMappingId: body.subjectMappingId,
        chaptersCovered: chapters.length,
      },
      ip: clientIp(request.headers),
    });

    const withChapters = await prisma.programBookMapping.findUnique({
      where: { id: bookMapping.id },
      include: { book: { select: { titleUr: true, slug: true } }, chapters: true },
    });
    return ok({ bookMapping: withChapters }, { status: 201 });
  });
}

/**
 * GET /api/admin/curriculum/mappings/book?mappingId= — show every programme
 * that prescribes a shared book, with its OWN chapter coverage.
 */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "curriculum.create");
    const url = new URL(request.url);
    const mappingId = url.searchParams.get("mappingId");
    const bookId = url.searchParams.get("bookId");

    const where = {
      ...(mappingId ? { subjectMappingId: mappingId } : {}),
      ...(bookId ? { bookId } : {}),
    };
    const mappings = await prisma.programBookMapping.findMany({
      where,
      include: {
        book: { select: { titleUr: true, titleAr: true, slug: true } },
        subjectMapping: {
          include: {
            subject: { select: { nameUr: true } },
            academicYear: {
              include: { program: { select: { titleUr: true, familyKey: true, variantKey: true } } },
            },
          },
        },
        chapters: { include: { bookChapter: { select: { orderIndex: true, titleUr: true } } } },
      },
      orderBy: { orderIndex: "asc" },
    });
    return ok({ mappings });
  });
}
