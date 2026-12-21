import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { currentUser } from "@/server/auth/session";
import { requireUser } from "@/server/auth/guards";
import { profileUpdateSchema } from "@/lib/validation/auth";
import { audit } from "@/server/audit";

/** GET /api/auth/me — current session user with roles and permissions. */
export async function GET() {
  return handle(async () => {
    const user = await currentUser();
    return ok({ user });
  });
}

/**
 * PATCH /api/auth/me — profile management (Prompt 8 §1): display name,
 * preferred language, theme/reading preferences, learning preferences and the
 * selected programme. Strictly self-service — the session user only.
 */
export async function PATCH(request: Request) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const body = profileUpdateSchema.parse(await readJson(request));

    if (body.defaultProgramId) {
      const program = await prisma.curriculumProgram.findFirst({
        where: { id: body.defaultProgramId, deletedAt: null },
      });
      if (!program) throw new ApiError(404, "NOT_FOUND", "پروگرام موجود نہیں");
    }

    const { studyPreferencesUr, defaultProgramId, ...profileFields } = body;
    const profileData = Object.fromEntries(
      Object.entries(profileFields).filter(([, v]) => v !== undefined),
    );

    if (Object.keys(profileData).length > 0) {
      await prisma.userProfile.upsert({
        where: { userId: user.id },
        create: { userId: user.id, displayName: body.displayName ?? user.displayName, ...profileData },
        update: profileData,
      });
    }

    if (studyPreferencesUr !== undefined || defaultProgramId !== undefined) {
      const studentData = {
        ...(studyPreferencesUr !== undefined ? { studyPreferencesUr } : {}),
        ...(defaultProgramId !== undefined ? { defaultProgramId } : {}),
      };
      await prisma.studentProfile.upsert({
        where: { userId: user.id },
        create: { userId: user.id, ...studentData },
        update: studentData,
      });
    }

    await audit({
      actorId: user.id,
      action: "user.profile.update",
      entityType: "UserProfile",
      entityId: user.id,
    });
    return ok({ updated: true });
  });
}
