import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { videoCreateSchema } from "@/lib/validation/content";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/videos — optional video resources. */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "video.create");
    const { skip, take, page } = pagination(new URL(request.url));
    const [total, videos] = await Promise.all([
      prisma.videoResource.count(),
      prisma.videoResource.findMany({ orderBy: { createdAt: "desc" }, skip, take }),
    ]);
    return ok({ videos, page, total, pages: Math.ceil(total / take) });
  });
}

/** POST /api/admin/videos — attach an optional YouTube resource. */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "video.create");
    const body = videoCreateSchema.parse(await readJson(request));

    if (body.lessonId) {
      const lesson = await prisma.lesson.findFirst({ where: { id: body.lessonId, deletedAt: null } });
      if (!lesson) throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");
    }

    const video = await prisma.videoResource.create({
      data: {
        youtubeUrl: body.youtubeUrl,
        titleUr: body.titleUr,
        channelName: body.channelName,
        languageUr: body.languageUr,
        subjectId: body.subjectId,
        bookId: body.bookId,
        chapterId: body.chapterId,
        lessonId: body.lessonId,
        addedById: user.id,
      },
    });

    await audit({
      actorId: user.id,
      action: "video.create",
      entityType: "VideoResource",
      entityId: video.id,
      ip: clientIp(request.headers),
    });
    return ok({ video }, { status: 201 });
  });
}

/** DELETE /api/admin/videos?id= — remove a video resource. */
export async function DELETE(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "video.delete");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new ApiError(400, "MISSING_ID", "ویڈیو کی id ضروری ہے");

    const existing = await prisma.videoResource.findUnique({ where: { id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "ویڈیو موجود نہیں");

    await prisma.videoResource.delete({ where: { id } });
    await audit({
      actorId: user.id,
      action: "video.delete",
      entityType: "VideoResource",
      entityId: id,
      ip: clientIp(request.headers),
    });
    return ok({ deleted: true });
  });
}
