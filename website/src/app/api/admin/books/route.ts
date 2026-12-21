import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { bookCreateSchema, chapterCreateSchema } from "@/lib/validation/content";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";
import { buildSearchText } from "@/lib/arabic";

/** GET /api/admin/books — paginated global book catalogue.
 *  `?bookId=<id>` returns that single book's chapter inventory (Prompt 11 —
 *  chapter-coverage editor in the curriculum CMS). */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "book.update");
    const url = new URL(request.url);
    const bookId = url.searchParams.get("bookId");
    if (bookId) {
      const chapters = await prisma.bookChapter.findMany({
        where: { bookId, deletedAt: null },
        orderBy: { orderIndex: "asc" },
        select: { id: true, orderIndex: true, titleAr: true, titleUr: true },
      });
      return ok({ bookId, chapters });
    }
    const { skip, take, page } = pagination(url);
    const [total, books] = await Promise.all([
      prisma.book.count({ where: { deletedAt: null } }),
      prisma.book.findMany({
        where: { deletedAt: null },
        include: { author: true, subject: { select: { nameUr: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
    ]);
    return ok({ books, page, total, pages: Math.ceil(total / take) });
  });
}

/** POST /api/admin/books — add a GLOBAL book (shared, never per-programme). */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "book.create");
    const body = bookCreateSchema.parse(await readJson(request));

    const author = await prisma.author.findFirst({ where: { id: body.authorId, deletedAt: null } });
    if (!author) throw new ApiError(404, "NOT_FOUND", "مصنف موجود نہیں");
    const subject = await prisma.subject.findFirst({ where: { id: body.subjectId, deletedAt: null } });
    if (!subject) throw new ApiError(404, "NOT_FOUND", "علم موجود نہیں");

    const book = await prisma.book.create({
      data: {
        slug: body.slug,
        titleAr: body.titleAr,
        titleUr: body.titleUr,
        titleEn: body.titleEn,
        authorId: body.authorId,
        subjectId: body.subjectId,
        historicalPeriodUr: body.historicalPeriodUr,
        descriptionUr: body.descriptionUr,
        originalLanguage: body.originalLanguage,
        copyrightStatus: body.copyrightStatus,
        academicImportanceUr: body.academicImportanceUr,
        verificationNoteUr: body.verificationNoteUr,
        searchTextNormalized: buildSearchText(body.titleAr, body.titleUr, body.titleEn, author.nameUr, body.descriptionUr),
      },
    });

    await audit({
      actorId: user.id,
      action: "book.create",
      entityType: "Book",
      entityId: book.id,
      detail: { slug: body.slug },
      ip: clientIp(request.headers),
    });
    return ok({ book }, { status: 201 });
  });
}

/** PUT /api/admin/books — add a chapter to a book (canonical TOC). */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "chapter.create");
    const body = chapterCreateSchema.parse(await readJson(request));

    const book = await prisma.book.findFirst({ where: { id: body.bookId, deletedAt: null } });
    if (!book) throw new ApiError(404, "NOT_FOUND", "کتاب موجود نہیں");

    const chapter = await prisma.bookChapter.create({
      data: {
        bookId: body.bookId,
        orderIndex: body.orderIndex,
        titleUr: body.titleUr,
        titleAr: body.titleAr,
        verifiedSourceEditionId: body.verifiedSourceEditionId,
      },
    });

    await audit({
      actorId: user.id,
      action: "chapter.create",
      entityType: "BookChapter",
      entityId: chapter.id,
      detail: { bookId: body.bookId, orderIndex: body.orderIndex },
      ip: clientIp(request.headers),
    });
    return ok({ chapter }, { status: 201 });
  });
}
