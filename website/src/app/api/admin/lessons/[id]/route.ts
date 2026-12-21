import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { lessonUpdateSchema } from "@/lib/validation/content";
import { writeLessonBlocks, validateBlockPairs } from "@/server/services/lessons";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

interface Params {
  params: Promise<{ id: string }>;
}

/**
 * PUT /api/admin/lessons/[id] — edit a lesson's blocks (versions every save;
 * PUBLISHED lessons are immutable — corrections create a new draft version).
 */
export async function PUT(request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "lesson.update");
    const { id } = await params;
    const body = lessonUpdateSchema.parse(await readJson(request));

    const lesson = await prisma.lesson.findFirst({ where: { id, deletedAt: null } });
    if (!lesson) throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");

    if (body.titleUr || body.orderIndex !== undefined || body.estimatedDurationMinutes !== undefined) {
      await prisma.lesson.update({
        where: { id },
        data: {
          ...(body.titleUr ? { titleUr: body.titleUr } : {}),
          ...(body.orderIndex !== undefined ? { orderIndex: body.orderIndex } : {}),
          ...(body.estimatedDurationMinutes !== undefined
            ? { estimatedDurationMinutes: body.estimatedDurationMinutes }
            : {}),
        },
      });
    }

    let lessonVersion: number | undefined;
    if (body.blocks) {
      // pairing validated before any write (no partial block replacements)
      validateBlockPairs(body.blocks);
      const result = await writeLessonBlocks(id, body.blocks, user.id);
      lessonVersion = result.lessonVersion;
    }

    await audit({
      actorId: user.id,
      action: "lesson.update",
      entityType: "Lesson",
      entityId: id,
      detail: { blocksUpdated: Boolean(body.blocks) },
      ip: clientIp(request.headers),
    });

    return ok({ updated: true, lessonVersion });
  });
}
