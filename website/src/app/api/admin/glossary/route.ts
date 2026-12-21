import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { glossaryWriteSchema } from "@/lib/validation/library";
import { buildSearchText } from "@/lib/arabic";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/glossary — full glossary incl. drafts-free public data (glossary.manage). */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "glossary.manage");
    const { skip, take, page } = pagination(new URL(request.url));
    const [total, terms] = await Promise.all([
      prisma.glossaryEntry.count(),
      prisma.glossaryEntry.findMany({
        include: { subject: { select: { nameUr: true } } },
        orderBy: [{ category: "asc" }, { termAr: "asc" }],
        skip,
        take,
      }),
    ]);
    return ok({ terms, page, total, pages: Math.ceil(total / take) });
  });
}

/** POST /api/admin/glossary — add a terminology record (Prompt 10 §4). */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "glossary.manage");
    const body = glossaryWriteSchema.parse(await readJson(request));

    if (body.subjectId && !(await prisma.subject.findFirst({ where: { id: body.subjectId, deletedAt: null } })))
      throw new ApiError(404, "NOT_FOUND", "مضمون موجود نہیں");

    const dup = await prisma.glossaryEntry.findFirst({
      where: { termAr: body.termAr, subjectId: body.subjectId ?? null },
    });
    if (dup) throw new ApiError(409, "ALREADY_EXISTS", "یہ اصطلاح اِسی مضمون میں پہلے سے موجود ہے");

    const term = await prisma.glossaryEntry.create({
      data: {
        termAr: body.termAr,
        urduMeaning: body.urduMeaning,
        urduDefinition: body.urduDefinition ?? null,
        englishEquivalent: body.englishEquivalent ?? null,
        rootLetters: body.rootLetters ?? null,
        grammaticalCategory: body.grammaticalCategory ?? null,
        exampleAr: body.exampleAr ?? null,
        exampleUr: body.exampleUr ?? null,
        sourceUr: body.sourceUr ?? null,
        category: body.category,
        subjectId: body.subjectId ?? null,
        relatedTermIds: body.relatedTermIds,
        searchTextNormalized: buildSearchText(body.termAr, body.urduMeaning, body.urduDefinition, body.englishEquivalent, body.rootLetters),
      },
    });

    await audit({
      actorId: user.id,
      action: "glossary.create",
      entityType: "GlossaryEntry",
      entityId: term.id,
      detail: { term: body.termAr, category: body.category },
      ip: clientIp(request.headers),
    });
    return ok({ term }, { status: 201 });
  });
}

/** PATCH /api/admin/glossary — update a terminology record. */
export async function PATCH(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "glossary.manage");
    const body = glossaryWriteSchema.parse(await readJson(request));
    if (!body.id) throw new ApiError(400, "ID_REQUIRED", "شناخت درکار ہے");
    const existing = await prisma.glossaryEntry.findUnique({ where: { id: body.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "اصطلاح موجود نہیں");

    const dup = await prisma.glossaryEntry.findFirst({
      where: { termAr: body.termAr, subjectId: body.subjectId ?? null, id: { not: body.id } },
    });
    if (dup) throw new ApiError(409, "ALREADY_EXISTS", "یہ اصطلاح اِسی مضمون میں پہلے سے موجود ہے");

    const term = await prisma.glossaryEntry.update({
      where: { id: body.id },
      data: {
        termAr: body.termAr,
        urduMeaning: body.urduMeaning,
        urduDefinition: body.urduDefinition ?? null,
        englishEquivalent: body.englishEquivalent ?? null,
        rootLetters: body.rootLetters ?? null,
        grammaticalCategory: body.grammaticalCategory ?? null,
        exampleAr: body.exampleAr ?? null,
        exampleUr: body.exampleUr ?? null,
        sourceUr: body.sourceUr ?? null,
        category: body.category,
        subjectId: body.subjectId ?? null,
        relatedTermIds: body.relatedTermIds,
        searchTextNormalized: buildSearchText(body.termAr, body.urduMeaning, body.urduDefinition, body.englishEquivalent, body.rootLetters),
      },
    });

    await audit({
      actorId: user.id,
      action: "glossary.update",
      entityType: "GlossaryEntry",
      entityId: term.id,
      ip: clientIp(request.headers),
    });
    return ok({ term });
  });
}

/** DELETE /api/admin/glossary?id= — remove a terminology record. */
export async function DELETE(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "glossary.manage");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new ApiError(400, "MISSING_ID", "اصطلاح کی id ضروری ہے");
    const existing = await prisma.glossaryEntry.findUnique({ where: { id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "اصطلاح موجود نہیں");

    // keep stored references consistent: strip this id from related lists
    await prisma.$executeRaw`UPDATE "GlossaryEntry" SET "relatedTermIds" = array_remove("relatedTermIds", ${id}) WHERE ${id} = ANY("relatedTermIds")`;
    await prisma.glossaryEntry.delete({ where: { id } });
    await audit({
      actorId: user.id,
      action: "glossary.delete",
      entityType: "GlossaryEntry",
      entityId: id,
      ip: clientIp(request.headers),
    });
    return ok({ deleted: true });
  });
}
