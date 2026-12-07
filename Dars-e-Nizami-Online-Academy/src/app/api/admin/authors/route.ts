import { prisma } from "@/server/db";
import { uniqueAuthorSlug } from "@/lib/slug";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { authorCreateSchema } from "@/lib/validation/content";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** POST /api/admin/authors — verified classical author records only. */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "book.create");
    const body = authorCreateSchema.parse(await readJson(request));

    if (body.birthYear && body.deathYear && body.deathYear < body.birthYear) {
      throw new ApiError(400, "INVALID_DATES", "وفات کا سال پیدائش سے پہلے ممکن نہیں");
    }

    const takenSlugs = new Set((await prisma.author.findMany({ select: { slug: true } })).map((a) => a.slug));
    const author = await prisma.author.create({
      data: {
        nameAr: body.nameAr,
        nameUr: body.nameUr,
        slug: uniqueAuthorSlug(takenSlugs, body.nameEn, body.nameUr),
        nameEn: body.nameEn,
        bioUr: body.bioUr,
        birthYear: body.birthYear,
        deathYear: body.deathYear,
        deathYearHijri: body.deathYearHijri,
        verifiedAt: new Date(), // creation under book.create permission implies verification duty
      },
    });

    await audit({
      actorId: user.id,
      action: "author.create",
      entityType: "Author",
      entityId: author.id,
      ip: clientIp(request.headers),
    });
    return ok({ author }, { status: 201 });
  });
}
