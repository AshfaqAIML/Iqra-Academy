import { prisma } from "@/server/db";
import { handle, ok, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { writeLessonBlocks } from "@/server/services/lessons";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

interface Params {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/admin/lessons/[id]/restore — restore a previous version
 * (Prompt 6 §6). The old snapshot is written back as a NEW version with a
 * change summary (history is never rewritten); PUBLISHED lessons are
 * immutable — they must go through the correction cycle (RETIRED → DRAFT).
 */
export async function POST(request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "lesson.update");
    const { id } = await params;
    const body = (await request.json()) as { versionNumber?: number };
    if (typeof body.versionNumber !== "number") {
      throw new ApiError(400, "VALIDATION", "versionNumber لازم ہے");
    }

    const lesson = await prisma.lesson.findFirst({ where: { id, deletedAt: null } });
    if (!lesson) throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");
    if (lesson.publicationStatus === "PUBLISHED") {
      throw new ApiError(
        409,
        "PUBLISHED_IMMUTABLE",
        "شائع شدہ سبق براہِ راست ری اسٹور نہیں ہو سکتا — پہلے تصحیحی سلسلہ شروع کریں",
      );
    }

    const version = await prisma.lessonVersion.findUnique({
      where: { lessonId_versionNumber: { lessonId: id, versionNumber: body.versionNumber } },
    });
    if (!version) throw new ApiError(404, "NOT_FOUND", "یہ نسخہ موجود نہیں");

    const blocks = (Array.isArray(version.snapshot)
      ? version.snapshot
      : []) as unknown as Parameters<typeof writeLessonBlocks>[1];
    const result = await writeLessonBlocks(id, blocks, user.id, {
      changeSummaryUr: `نسخہ ${version.versionNumber} بحال کیا گیا`,
    });

    await audit({
      actorId: user.id,
      action: "lesson.version.restore",
      entityType: "Lesson",
      entityId: id,
      detail: { restoredFrom: version.versionNumber, newVersion: result.lessonVersion },
      ip: clientIp(request.headers),
    });

    return ok({ restored: true, lessonVersion: result.lessonVersion });
  });
}
