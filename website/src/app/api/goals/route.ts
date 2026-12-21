import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { goalUpsertSchema } from "@/lib/validation/learning";
import { myGoal } from "@/server/queries/student";

/**
 * Study planner (Prompt 8 §7) — daily/weekly goals with streaks and gentle
 * statistics. Ownership-scoped; a student manages only their own goal.
 */
export async function GET() {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    return ok(await myGoal(user.id));
  });
}

/** POST /api/goals — set or update the active study goal. */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = goalUpsertSchema.parse(await readJson(request));

    const active = await prisma.studyGoal.findFirst({
      where: { userId: user.id, active: true },
      orderBy: { createdAt: "desc" },
    });

    if (active) {
      const goal = await prisma.studyGoal.update({
        where: { id: active.id },
        data: {
          ...(body.targetLessonsPerDay !== undefined ? { targetLessonsPerDay: body.targetLessonsPerDay } : {}),
          ...(body.targetLessonsPerWeek !== undefined ? { targetLessonsPerWeek: body.targetLessonsPerWeek } : {}),
        },
      });
      return ok({ goal });
    }

    const goal = await prisma.studyGoal.create({
      data: {
        userId: user.id,
        startDate: new Date(),
        ...(body.targetLessonsPerDay !== undefined ? { targetLessonsPerDay: body.targetLessonsPerDay } : {}),
        ...(body.targetLessonsPerWeek !== undefined ? { targetLessonsPerWeek: body.targetLessonsPerWeek } : {}),
      },
    });
    return ok({ goal }, { status: 201 });
  });
}

/** PUT /api/goals — deactivate the active goal (pause planning, no data loss). */
export async function PUT() {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const active = await prisma.studyGoal.findFirst({ where: { userId: user.id, active: true } });
    if (!active) throw new ApiError(404, "NOT_FOUND", "فعال ہدف موجود نہیں");
    await prisma.studyGoal.update({ where: { id: active.id }, data: { active: false, endDate: new Date() } });
    return ok({ deactivated: true });
  });
}
