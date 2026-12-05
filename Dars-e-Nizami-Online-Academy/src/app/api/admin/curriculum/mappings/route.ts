import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { mappingCreateSchema, prerequisiteCreateSchema } from "@/lib/validation/curriculum";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/**
 * POST /api/admin/curriculum/mappings — map a subject into a programme-year.
 * Everything programme-specific (objectives, hours, assessment requirements)
 * lives here, NEVER on the global subject.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.create");
    const body = mappingCreateSchema.parse(await readJson(request));

    const year = await prisma.academicYear.findFirst({
      where: { id: body.academicYearId, program: { deletedAt: null } },
    });
    if (!year) throw new ApiError(404, "NOT_FOUND", "تعلیمی سال موجود نہیں");
    const subject = await prisma.subject.findFirst({
      where: { id: body.subjectId, deletedAt: null },
    });
    if (!subject) throw new ApiError(404, "NOT_FOUND", "علم موجود نہیں");

    const mapping = await prisma.programSubjectMapping.create({
      data: {
        academicYearId: body.academicYearId,
        subjectId: body.subjectId,
        objectivesUr: body.objectivesUr,
        learningHours: body.learningHours,
        assessmentRequirementsUr: body.assessmentRequirementsUr,
        sortOrder: body.sortOrder,
      },
    });

    await audit({
      actorId: user.id,
      action: "curriculum.mapping.create",
      entityType: "ProgramSubjectMapping",
      entityId: mapping.id,
      detail: { subjectId: body.subjectId, academicYearId: body.academicYearId },
      ip: clientIp(request.headers),
    });

    return ok({ mapping }, { status: 201 });
  });
}

/**
 * PUT /api/admin/curriculum/mappings — add a prerequisite between mappings.
 */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.create");
    const body = prerequisiteCreateSchema.parse(await readJson(request));
    if (body.mappingId === body.prerequisiteMappingId) {
      throw new ApiError(400, "SELF_PREREQUISITE", "کوئی علم اپنی خود پیش نہیں ہو سکتا");
    }
    const prerequisite = await prisma.prerequisite.create({ data: body });
    await audit({
      actorId: user.id,
      action: "curriculum.prerequisite.create",
      entityType: "Prerequisite",
      entityId: prerequisite.id,
      ip: clientIp(request.headers),
    });
    return ok({ prerequisite }, { status: 201 });
  });
}
