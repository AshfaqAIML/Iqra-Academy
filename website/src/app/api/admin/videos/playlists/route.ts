import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { playlistWriteSchema } from "@/lib/validation/library";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/videos/playlists — playlists with video counts. */
export async function GET() {
  return handle(async () => {
    await requirePermission(await currentUser(), "video.create");
    const playlists = await prisma.videoPlaylist.findMany({
      include: {
        subject: { select: { nameUr: true } },
        _count: { select: { videos: true } },
      },
      orderBy: { titleUr: "asc" },
    });
    return ok({ playlists });
  });
}

/** POST /api/admin/videos/playlists — create a playlist (§3 video playlists). */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "video.create");
    const body = playlistWriteSchema.parse(await readJson(request));
    if (body.subjectId && !(await prisma.subject.findFirst({ where: { id: body.subjectId, deletedAt: null } })))
      throw new ApiError(404, "NOT_FOUND", "مضمون موجود نہیں");

    const playlist = await prisma.videoPlaylist.create({
      data: {
        titleUr: body.titleUr,
        titleEn: body.titleEn ?? null,
        descriptionUr: body.descriptionUr ?? null,
        subjectId: body.subjectId ?? null,
      },
    });
    await audit({
      actorId: user.id,
      action: "playlist.create",
      entityType: "VideoPlaylist",
      entityId: playlist.id,
      ip: clientIp(request.headers),
    });
    return ok({ playlist }, { status: 201 });
  });
}

/** PATCH /api/admin/videos/playlists — update a playlist. */
export async function PATCH(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "video.create");
    const body = playlistWriteSchema.parse(await readJson(request));
    if (!body.id) throw new ApiError(400, "ID_REQUIRED", "شناخت درکار ہے");
    const existing = await prisma.videoPlaylist.findUnique({ where: { id: body.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "پلے لسٹ موجود نہیں");

    const playlist = await prisma.videoPlaylist.update({
      where: { id: body.id },
      data: {
        titleUr: body.titleUr,
        titleEn: body.titleEn ?? null,
        descriptionUr: body.descriptionUr ?? null,
        subjectId: body.subjectId ?? null,
      },
    });
    await audit({
      actorId: user.id,
      action: "playlist.update",
      entityType: "VideoPlaylist",
      entityId: playlist.id,
      ip: clientIp(request.headers),
    });
    return ok({ playlist });
  });
}

/** DELETE /api/admin/videos/playlists?id= — delete (videos keep, playlistId SetNull). */
export async function DELETE(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "video.delete");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new ApiError(400, "MISSING_ID", "پلے لسٹ کی id ضروری ہے");
    const existing = await prisma.videoPlaylist.findUnique({ where: { id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "پلے لسٹ موجود نہیں");

    await prisma.videoPlaylist.delete({ where: { id } });
    await audit({
      actorId: user.id,
      action: "playlist.delete",
      entityType: "VideoPlaylist",
      entityId: id,
      ip: clientIp(request.headers),
    });
    return ok({ deleted: true });
  });
}
