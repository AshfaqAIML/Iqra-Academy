import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { authorityUpdateSchema } from "@/lib/validation/curriculum";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/curriculum/authorities — source records with institutions. */
export async function GET() {
  return handle(async () => {
    await requirePermission(await currentUser(), "curriculum.create");
    const authorities = await prisma.curriculumAuthority.findMany({
      include: {
        institution: true,
        versions: { include: { program: { select: { titleUr: true } } } },
      },
      orderBy: { id: "asc" },
    });
    return ok({ authorities });
  });
}

/**
 * PUT /api/admin/curriculum/authorities — update the source/verification
 * record of an institutional syllabus (Prompt 5 §Validation).
 */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.update");
    const body = authorityUpdateSchema.parse(await readJson(request));

    const existing = await prisma.curriculumAuthority.findUnique({ where: { id: body.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "سورس ریکارڈ موجود نہیں");

    const { id, sourceUrl, ...rest } = body;
    const authority = await prisma.curriculumAuthority.update({
      where: { id },
      data: {
        ...rest,
        ...(sourceUrl !== undefined ? { sourceUrl: sourceUrl || null } : {}),
        ...(body.verificationStatus === "VERIFIED" ? { verifiedAt: new Date() } : {}),
      },
    });

    await audit({
      actorId: user.id,
      action: "curriculum.authority.update",
      entityType: "CurriculumAuthority",
      entityId: authority.id,
      detail: { fields: Object.keys(body).filter((k) => k !== "id") },
      ip: clientIp(request.headers),
    });

    return ok({ authority });
  });
}
