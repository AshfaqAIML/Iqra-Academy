import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { classCreateSchema } from "@/lib/validation/curriculum";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/curriculum/classes?academicYearId= — classes of a year. */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "curriculum.create");
    const academicYearId = new URL(request.url).searchParams.get("academicYearId");
    const classes = await prisma.class.findMany({
      where: academicYearId ? { academicYearId } : undefined,
      include: {
        academicYear: { select: { yearNumber: true, titleUr: true, program: { select: { titleUr: true } } } },
        teacher: { select: { profile: { select: { displayName: true } } } },
      },
      orderBy: { nameUr: "asc" },
    });
    return ok({ classes });
  });
}

/** POST /api/admin/curriculum/classes — create a class (Prompt 6 §2). */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "curriculum.create");
    const body = classCreateSchema.parse(await readJson(request));
    const year = await prisma.academicYear.findUnique({ where: { id: body.academicYearId } });
    if (!year) throw new ApiError(404, "NOT_FOUND", "تعلیمی سال موجود نہیں");
    if (body.teacherId) {
      const teacher = await prisma.user.findFirst({
        where: { id: body.teacherId, roles: { some: { role: { key: "TEACHER" } } } },
      });
      if (!teacher) throw new ApiError(400, "NOT_A_TEACHER", "منتخب صارف استاد نہیں ہے");
    }

    const cls = await prisma.class.create({ data: body });
    await audit({
      actorId: user.id,
      action: "curriculum.class.create",
      entityType: "Class",
      entityId: cls.id,
      detail: { academicYearId: body.academicYearId },
      ip: clientIp(request.headers),
    });
    return ok({ class: cls }, { status: 201 });
  });
}
