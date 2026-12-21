import "server-only";
import { prisma } from "@/server/db";
import { ApiError } from "@/server/http";
import { audit } from "@/server/audit";
import { PUBLICATION_TRANSITIONS, type PUBLICATION_STATES } from "@/lib/constants/content";

/**
 * Lesson publication workflow (DATABASE_ARCHITECTURE §4 state machine).
 * Every transition is validated, audit-logged and appended to
 * ApprovalHistory. A correction path returns the lesson to DRAFT as a NEW
 * version — published content is never silently overwritten.
 */
export async function transitionLessonStatus(options: {
  lessonId: string;
  toStatus: (typeof PUBLICATION_STATES)[number];
  actorId: string;
  noteUr?: string;
  ip?: string | null;
}): Promise<{ from: string; to: string }> {
  const { lessonId, toStatus, actorId, noteUr, ip } = options;

  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) {
    throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");
  }

  const from = lesson.publicationStatus as (typeof PUBLICATION_STATES)[number];
  const allowed = PUBLICATION_TRANSITIONS[from] ?? [];
  if (!allowed.includes(toStatus)) {
    throw new ApiError(
      409,
      "ILLEGAL_TRANSITION",
      `اشاعت کی حالت «${from}» سے «${toStatus}» تک جائز منتقلی نہیں`,
    );
  }

  // Both approvals are required before APPROVED → PUBLISHED is possible.
  if (toStatus === "APPROVED" || toStatus === "PUBLISHED") {
    if (lesson.academicReviewStatus !== "APPROVED") {
      throw new ApiError(409, "APPROVAL_MISSING", "علمی جائزہ ابھی مکمل نہیں ہوا");
    }
    if (toStatus === "PUBLISHED" && lesson.languageReviewStatus !== "APPROVED") {
      throw new ApiError(409, "APPROVAL_MISSING", "لسانی جائزہ ابھی مکمل نہیں ہوا");
    }
  }

  // A corrections path creates a fresh draft version of the same lesson.
  if (toStatus === "DRAFT" && from === "PUBLISHED") {
    await snapshotLessonVersion(lessonId, actorId, noteUr ?? "تصحیح کے بعد نیا مسودہ");
  }

  await prisma.lesson.update({
    where: { id: lessonId },
    data: { publicationStatus: toStatus },
  });

  await prisma.approvalHistory.create({
    data: {
      lessonId,
      fromStatus: from,
      toStatus,
      actorId,
      noteUr,
    },
  });

  await audit({
    actorId,
    action: "lesson.status.change",
    entityType: "Lesson",
    entityId: lessonId,
    detail: { from, to: toStatus },
    ip,
  });

  return { from, to: toStatus };
}

/** Snapshot the current blocks into LessonVersions (never overwrite history). */
export async function snapshotLessonVersion(
  lessonId: string,
  editorId: string,
  changeSummaryUr: string,
): Promise<number> {
  const lesson = await prisma.lesson.findUniqueOrThrow({
    where: { id: lessonId },
    include: { blocks: { orderBy: { orderIndex: "asc" } } },
  });
  const last = await prisma.lessonVersion.findFirst({
    where: { lessonId },
    orderBy: { versionNumber: "desc" },
    select: { versionNumber: true },
  });
  const versionNumber = (last?.versionNumber ?? 0) + 1;
  await prisma.lessonVersion.create({
    data: {
      lessonId,
      versionNumber,
      editorId,
      changeSummaryUr,
      snapshot: {
        title: lesson.titleUr,
        blocks: lesson.blocks.map((b) => ({
          orderIndex: b.orderIndex,
          type: b.type,
          data: b.data,
          lang: b.lang,
          dir: b.dir,
        })),
      } as never,
    },
  });
  return versionNumber;
}
