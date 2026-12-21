import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { programCreateSchema, programUpdateSchema } from "@/lib/validation/curriculum";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/curriculum/programs — list programmes (staff). */
export async function GET() {
  return handle(async () => {
    await requirePermission(await currentUser(), "curriculum.create");
    const programs = await prisma.curriculumProgram.findMany({
      where: { deletedAt: null },
      include: { variant: true, _count: { select: { years: true, enrollments: true } } },
      orderBy: [{ familyKey: "asc" }, { variantKey: "asc" }],
    });
    return ok({ programs });
  });
}

/**
 * POST /api/admin/curriculum/programs — create a programme. The 7-year and
 * 8-year variants are separate records (unique familyKey + variantKey).
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.create");
    const body = programCreateSchema.parse(await readJson(request));

    const program = await prisma.curriculumProgram.create({
      data: {
        familyKey: body.familyKey,
        variantKey: body.variantKey,
        titleUr: body.titleUr,
        titleEn: body.titleEn,
        durationYears: body.durationYears,
        classification: body.classification,
        recognitionStatusUr: body.recognitionStatusUr,
        descriptionUr: body.descriptionUr,
        structureStatusUr: body.structureStatusUr,
        variant: {
          create: {
            familyKey: body.familyKey,
            variantKey: body.variantKey,
            labelUr: body.titleUr,
            descriptionUr: body.structureStatusUr,
          },
        },
      },
      include: { variant: true },
    });

    await audit({
      actorId: user.id,
      action: "curriculum.program.create",
      entityType: "CurriculumProgram",
      entityId: program.id,
      detail: { familyKey: body.familyKey, variantKey: body.variantKey },
      ip: clientIp(request.headers),
    });

    return ok({ program }, { status: 201 });
  });
}

/**
 * PUT /api/admin/curriculum/programs — update programme comparison fields
 * (Prompt 5: entry requirements, depth of study, completion requirements).
 */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.update");
    const body = programUpdateSchema.parse(await readJson(request));

    const existing = await prisma.curriculumProgram.findFirst({
      where: { id: body.id, deletedAt: null },
    });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "پروگرام موجود نہیں");

    const { id, ...fields } = body;
    const program = await prisma.curriculumProgram.update({
      where: { id },
      data: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
    });

    await audit({
      actorId: user.id,
      action: "curriculum.program.update",
      entityType: "CurriculumProgram",
      entityId: program.id,
      detail: { fields: Object.keys(fields) },
      ip: clientIp(request.headers),
    });

    return ok({ program });
  });
}
