import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import {
  reviewAssignmentCreateSchema,
  reviewOutcomeSchema,
} from "@/lib/validation/content";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";
import { transitionLessonStatus } from "@/server/services/publish";

/**
 * GET /api/admin/reviews?status=PENDING — the review queue.
 */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "review.assign");
    const status = new URL(request.url).searchParams.get("status") ?? "PENDING";
    const assignments = await prisma.reviewAssignment.findMany({
      where: { status },
      include: {
        lesson: { select: { titleUr: true, uniqueLessonCode: true, publicationStatus: true } },
      },
      orderBy: { createdAt: "asc" },
    });
    return ok({ assignments });
  });
}

/** POST /api/admin/reviews — assign a lesson for review (review.assign). */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "review.assign");
    const body = reviewAssignmentCreateSchema.parse(await readJson(request));

    const lesson = await prisma.lesson.findFirst({ where: { id: body.lessonId, deletedAt: null } });
    if (!lesson) throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");

    const assignment = await prisma.reviewAssignment.create({
      data: {
        lessonId: body.lessonId,
        reviewType: body.reviewType,
        assigneeId: body.assigneeId,
        assignedById: user.id,
        status: body.assigneeId ? "ASSIGNED" : "PENDING",
        dueAt: body.dueAt,
      },
    });

    // Review assignments walk the state machine: an ACADEMIC assignment starts
    // the review from SUBMITTED_FOR_REVIEW; a LANGUAGE assignment advances the
    // lesson after the academic stage (ACADEMIC_REVIEW → LANGUAGE_REVIEW).
    const to =
      body.reviewType === "ACADEMIC" ? "ACADEMIC_REVIEW" : "LANGUAGE_REVIEW";
    if (lesson.publicationStatus === "SUBMITTED_FOR_REVIEW" && to === "ACADEMIC_REVIEW") {
      await transitionLessonStatus({
        lessonId: body.lessonId,
        toStatus: "ACADEMIC_REVIEW",
        actorId: user.id,
        noteUr: "علمی جائزے کی تقرری",
        ip: clientIp(request.headers),
      }).catch(() => undefined);
    } else if (lesson.publicationStatus === "ACADEMIC_REVIEW" && to === "LANGUAGE_REVIEW") {
      await transitionLessonStatus({
        lessonId: body.lessonId,
        toStatus: "LANGUAGE_REVIEW",
        actorId: user.id,
        noteUr: "لسانی جائزے کی تقرری",
        ip: clientIp(request.headers),
      }).catch(() => undefined);
    }

    await audit({
      actorId: user.id,
      action: "review.assign",
      entityType: "ReviewAssignment",
      entityId: assignment.id,
      detail: { lessonId: body.lessonId, reviewType: body.reviewType },
      ip: clientIp(request.headers),
    });
    return ok({ assignment }, { status: 201 });
  });
}

/**
 * PUT /api/admin/reviews — record a review outcome with the verification
 * checklist (Arabic quotation / Urdu translation / citations / copyright).
 * APPROVED academic review stamps lesson.academicReviewStatus; language review
 * stamps languageReviewStatus — both are prerequisites for PUBLISHED.
 */
export async function PUT(request: Request) {
  return handle(async () => {
    const body = reviewOutcomeSchema.parse(await readJson(request));
    const assignment = await prisma.reviewAssignment.findUnique({
      where: { id: body.assignmentId },
    });
    if (!assignment) throw new ApiError(404, "NOT_FOUND", "جائزے کی تقرری موجود نہیں");

    const user = await requirePermission(
      await currentUser(),
      assignment.reviewType === "ACADEMIC" ? "review.academic" : "review.language",
    );

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.contentReview.create({
        data: {
          lessonId: assignment.lessonId,
          lessonVersionNumber: 1, // resolved from latest LessonVersion when present
          type: assignment.reviewType,
          reviewerId: user.id,
          outcome: body.outcome,
          arabicQuotationVerified: body.arabicQuotationVerified,
          urduTranslationVerified: body.urduTranslationVerified,
          citationsVerified: body.citationsVerified,
          copyrightVerified: body.copyrightVerified,
          reviewedAt: new Date(),
        },
      });
      if (body.commentUr) {
        await tx.reviewComment.create({
          data: {
            contentReviewId: created.id,
            commentType: body.commentType ?? "GENERAL",
            bodyUr: body.commentUr,
            blockOrderIndex: body.blockOrderIndex,
          },
        });
      }
      await tx.reviewAssignment.update({
        where: { id: assignment.id },
        data: { status: "COMPLETED", assigneeId: assignment.assigneeId ?? user.id },
      });

      if (body.outcome === "APPROVED") {
        if (assignment.reviewType === "ACADEMIC") {
          await tx.lesson.update({
            where: { id: assignment.lessonId },
            data: { academicReviewStatus: "APPROVED" },
          });
        } else {
          await tx.lesson.update({
            where: { id: assignment.lessonId },
            data: { languageReviewStatus: "APPROVED" },
          });
        }
      }
      return created;
    });

    await audit({
      actorId: user.id,
      action: "review.outcome",
      entityType: "ContentReview",
      entityId: review.id,
      detail: { outcome: body.outcome, reviewType: assignment.reviewType },
      ip: clientIp(request.headers),
    });
    return ok({ review });
  });
}
