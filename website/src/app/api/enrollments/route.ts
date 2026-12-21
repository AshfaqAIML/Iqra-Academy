import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { enrollSchema, enrollmentStatusSchema } from "@/lib/validation/learning";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/enrollments — the signed-in student's own enrolments only. */
export async function GET() {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: user.id },
      include: { program: { select: { titleUr: true, familyKey: true, variantKey: true, durationYears: true } } },
      orderBy: { enrolledAt: "desc" },
    });
    return ok({ enrollments });
  });
}

/** POST /api/enrollments — self-enrolment in a programme (multi-programme allowed). */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = enrollSchema.parse(await readJson(request));

    const program = await prisma.curriculumProgram.findFirst({
      where: { id: body.curriculumProgramId, deletedAt: null },
    });
    if (!program) throw new ApiError(404, "NOT_FOUND", "پروگرام موجود نہیں");
    if (body.startYearNumber > program.durationYears) {
      throw new ApiError(400, "YEAR_OUT_OF_RANGE", "یہ سال اس پروگرام میں موجود نہیں");
    }

    const enrollment = await prisma.enrollment.upsert({
      where: {
        userId_curriculumProgramId: {
          userId: user.id,
          curriculumProgramId: body.curriculumProgramId,
        },
      },
      create: {
        userId: user.id,
        curriculumProgramId: body.curriculumProgramId,
        startYearNumber: body.startYearNumber,
      },
      update: {}, // already enrolled — idempotent
      include: { program: { select: { titleUr: true } } },
    });

    await audit({
      actorId: user.id,
      action: "student.enroll",
      entityType: "Enrollment",
      entityId: enrollment.id,
      ip: clientIp(request.headers),
    });
    return ok({ enrollment }, { status: 201 });
  });
}

/** PUT /api/enrollments — pause/complete own enrolment. */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = enrollmentStatusSchema.parse(await readJson(request));

    const existing = await prisma.enrollment.findFirst({
      where: { id: body.enrollmentId, userId: user.id }, // ownership-scoped
    });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "داخلگی موجود نہیں");

    const enrollment = await prisma.enrollment.update({
      where: { id: body.enrollmentId },
      data: { status: body.status },
    });
    return ok({ enrollment });
  });
}
