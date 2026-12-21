import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { subjectCreateSchema } from "@/lib/validation/content";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/subjects — paginated subject catalogue. */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "subject.update");
    const { skip, take, page, limit } = pagination(new URL(request.url));
    const [total, subjects] = await Promise.all([
      prisma.subject.count({ where: { deletedAt: null } }),
      prisma.subject.findMany({
        where: { deletedAt: null },
        orderBy: { sortOrder: "asc" },
        skip,
        take,
      }),
    ]);
    return ok({ subjects, page, limit, total, pages: Math.ceil(total / take) });
  });
}

/** POST /api/admin/subjects — create a global catalogue subject. */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "subject.create");
    const body = subjectCreateSchema.parse(await readJson(request));

    const subject = await prisma.subject.create({
      data: {
        slug: body.slug,
        nameUr: body.nameUr,
        nameAr: body.nameAr,
        nameEn: body.nameEn,
        groupKey: body.groupKey,
        descriptionUr: body.descriptionUr,
        sortOrder: body.sortOrder,
      },
    });

    await audit({
      actorId: user.id,
      action: "subject.create",
      entityType: "Subject",
      entityId: subject.id,
      ip: clientIp(request.headers),
    });
    return ok({ subject }, { status: 201 });
  });
}
