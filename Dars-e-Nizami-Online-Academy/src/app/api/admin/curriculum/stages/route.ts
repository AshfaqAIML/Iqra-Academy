import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { stageCreateSchema, stageUpdateSchema } from "@/lib/validation/curriculum";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/curriculum/stages?programId= — stages of a programme. */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "curriculum.create");
    const programId = new URL(request.url).searchParams.get("programId");
    const stages = await prisma.academicStage.findMany({
      where: programId ? { programId } : undefined,
      orderBy: { orderIndex: "asc" },
    });
    return ok({ stages });
  });
}

/** POST /api/admin/curriculum/stages — create an academic stage. */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.create");
    const body = stageCreateSchema.parse(await readJson(request));
    const program = await prisma.curriculumProgram.findFirst({
      where: { id: body.programId, deletedAt: null },
    });
    if (!program) throw new ApiError(404, "NOT_FOUND", "پروگرام موجود نہیں");

    const dup = await prisma.academicStage.findFirst({
      where: { programId: body.programId, stageKey: body.stageKey },
    });
    if (dup) throw new ApiError(409, "STAGE_EXISTS", "یہ مرحلہ اس پروگرام میں پہلے سے موجود ہے");

    const last = await prisma.academicStage.findFirst({
      where: { programId: body.programId },
      orderBy: { orderIndex: "desc" },
      select: { orderIndex: true },
    });
    const stage = await prisma.academicStage.create({
      data: {
        programId: body.programId,
        stageKey: body.stageKey,
        titleUr: body.titleUr,
        descriptionUr: body.descriptionUr,
        orderIndex: body.orderIndex ?? (last ? last.orderIndex + 1 : 1),
      },
    });

    await audit({
      actorId: user.id,
      action: "curriculum.stage.create",
      entityType: "AcademicStage",
      entityId: stage.id,
      ip: clientIp(request.headers),
    });
    return ok({ stage }, { status: 201 });
  });
}

/** PUT /api/admin/curriculum/stages — rename or reorder a stage. */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.update");
    const body = stageUpdateSchema.parse(await readJson(request));
    const { id, ...fields } = body;
    const stage = await prisma.academicStage.update({
      where: { id },
      data: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
    });
    await audit({
      actorId: user.id,
      action: "curriculum.stage.update",
      entityType: "AcademicStage",
      entityId: stage.id,
      ip: clientIp(request.headers),
    });
    return ok({ stage });
  });
}
