import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { yearCreateSchema, yearUpdateSchema } from "@/lib/validation/curriculum";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** POST /api/admin/curriculum/years — an academic year inside a programme. */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.create");
    const body = yearCreateSchema.parse(await readJson(request));

    const program = await prisma.curriculumProgram.findFirst({
      where: { id: body.programId, deletedAt: null },
    });
    if (!program) throw new ApiError(404, "NOT_FOUND", "پروگرام موجود نہیں");

    if (body.yearNumber > program.durationYears) {
      throw new ApiError(
        400,
        "YEAR_OUT_OF_RANGE",
        `یہ پروگرام ${program.durationYears} سال کا ہے — سال ${body.yearNumber} ممکن نہیں`,
      );
    }

    const year = await prisma.academicYear.create({
      data: {
        programId: body.programId,
        yearNumber: body.yearNumber,
        titleUr: body.titleUr,
        stageId: body.stageId,
        focusUr: body.focusUr,
        objectivesUr: body.objectivesUr,
        completionCriteriaUr: body.completionCriteriaUr,
      },
    });

    await audit({
      actorId: user.id,
      action: "curriculum.year.create",
      entityType: "AcademicYear",
      entityId: year.id,
      detail: { programId: body.programId, yearNumber: body.yearNumber },
      ip: clientIp(request.headers),
    });

    return ok({ year }, { status: 201 });
  });
}

/**
 * PUT /api/admin/curriculum/years — update a year's curriculum fields
 * (Prompt 5: objectives, revision units, exam structure, hours, completion).
 */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.update");
    const body = yearUpdateSchema.parse(await readJson(request));

    const existing = await prisma.academicYear.findUnique({ where: { id: body.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "تعلیمی سال موجود نہیں");

    const { id, ...fields } = body;
    const year = await prisma.academicYear.update({
      where: { id },
      data: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)),
    });

    await audit({
      actorId: user.id,
      action: "curriculum.year.update",
      entityType: "AcademicYear",
      entityId: year.id,
      detail: { yearNumber: year.yearNumber, fields: Object.keys(fields) },
      ip: clientIp(request.headers),
    });

    return ok({ year });
  });
}
