import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { videoWriteSchema } from "@/lib/validation/library";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** Extract the YouTube video id for embed validation (never scrape content). */
function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

/** GET /api/admin/videos — every video resource incl. drafts (video.create). */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "video.create");
    const { skip, take, page } = pagination(new URL(request.url));
    const [total, videos] = await Promise.all([
      prisma.videoResource.count(),
      prisma.videoResource.findMany({
        include: {
          subject: { select: { nameUr: true } },
          book: { select: { titleUr: true } },
          lesson: { select: { titleUr: true, uniqueLessonCode: true } },
          playlist: { select: { titleUr: true } },
        },
        orderBy: [{ playlistId: "asc" }, { position: "asc" }, { createdAt: "desc" }],
        skip,
        take,
      }),
    ]);
    return ok({ videos, page, total, pages: Math.ceil(total / take) });
  });
}

/** POST /api/admin/videos — teachers/administrators add a video resource (§3). */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "video.create");
    const body = videoWriteSchema.parse(await readJson(request));
    if (!youtubeId(body.youtubeUrl)) throw new ApiError(400, "INVALID_YOUTUBE_URL", "درست یوٹیوب لنک درکار ہے");

    // every non-null link must point at a real row
    if (body.subjectId && !(await prisma.subject.findFirst({ where: { id: body.subjectId, deletedAt: null } })))
      throw new ApiError(404, "NOT_FOUND", "مضمون موجود نہیں");
    if (body.bookId && !(await prisma.book.findFirst({ where: { id: body.bookId, deletedAt: null } })))
      throw new ApiError(404, "NOT_FOUND", "کتاب موجود نہیں");
    if (body.chapterId && !(await prisma.bookChapter.findFirst({ where: { id: body.chapterId, deletedAt: null } })))
      throw new ApiError(404, "NOT_FOUND", "باب موجود نہیں");
    if (body.lessonId && !(await prisma.lesson.findFirst({ where: { id: body.lessonId, deletedAt: null } })))
      throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");
    if (body.playlistId && !(await prisma.videoPlaylist.findUnique({ where: { id: body.playlistId } })))
      throw new ApiError(404, "NOT_FOUND", "پلے لسٹ موجود نہیں");

    const video = await prisma.videoResource.create({
      data: {
        youtubeUrl: body.youtubeUrl,
        titleUr: body.titleUr,
        titleEn: body.titleEn ?? null,
        channelName: body.channelName ?? null,
        thumbnailUrl: body.thumbnailUrl || null,
        language: body.language,
        descriptionUr: body.descriptionUr ?? null,
        subjectId: body.subjectId ?? null,
        bookId: body.bookId ?? null,
        chapterId: body.chapterId ?? null,
        lessonId: body.lessonId ?? null,
        playlistId: body.playlistId ?? null,
        position: body.position,
        externalUrl: body.externalUrl || null,
        copyrightStatus: body.copyrightStatus,
        publicationStatus: body.publicationStatus,
        addedById: user.id,
      },
    });

    await audit({
      actorId: user.id,
      action: "video.create",
      entityType: "VideoResource",
      entityId: video.id,
      detail: { title: body.titleUr, status: body.publicationStatus },
      ip: clientIp(request.headers),
    });
    return ok({ video }, { status: 201 });
  });
}

/** PATCH /api/admin/videos — update fields, incl. publish/unpublish. */
export async function PATCH(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "video.create");
    const body = videoWriteSchema.parse(await readJson(request));
    if (!body.id) throw new ApiError(400, "ID_REQUIRED", "شناخت درکار ہے");
    const existing = await prisma.videoResource.findUnique({ where: { id: body.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "ویڈیو موجود نہیں");
    if (!youtubeId(body.youtubeUrl)) throw new ApiError(400, "INVALID_YOUTUBE_URL", "درست یوٹیوب لنک درکار ہے");

    const video = await prisma.videoResource.update({
      where: { id: body.id },
      data: {
        youtubeUrl: body.youtubeUrl,
        titleUr: body.titleUr,
        titleEn: body.titleEn ?? null,
        channelName: body.channelName ?? null,
        thumbnailUrl: body.thumbnailUrl || null,
        language: body.language,
        descriptionUr: body.descriptionUr ?? null,
        subjectId: body.subjectId ?? null,
        bookId: body.bookId ?? null,
        chapterId: body.chapterId ?? null,
        lessonId: body.lessonId ?? null,
        playlistId: body.playlistId ?? null,
        position: body.position,
        externalUrl: body.externalUrl || null,
        copyrightStatus: body.copyrightStatus,
        publicationStatus: body.publicationStatus,
      },
    });

    await audit({
      actorId: user.id,
      action: "video.update",
      entityType: "VideoResource",
      entityId: video.id,
      detail: { status: body.publicationStatus },
      ip: clientIp(request.headers),
    });
    return ok({ video });
  });
}

/** DELETE /api/admin/videos?id= — remove a video resource (video.delete). */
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
