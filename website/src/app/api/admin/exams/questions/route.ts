import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";
import { questionReviewSchema } from "@/lib/validation/assessment";

/**
 * PATCH /api/admin/exams/questions — academic reviewer approves or rejects a
 * bank question (review.academic). Only APPROVED questions can be assembled
 * into examinations — unreviewed material is never treated as complete.
 */
export async function PATCH(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "review.academic");
    const body = questionReviewSchema.parse(await readJson(request));

    const existing = await prisma.question.findUnique({
      where: { id: body.questionId },
    });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "سوال موجود نہیں");

    const question = await prisma.question.update({
      where: { id: body.questionId },
      data: {
        reviewStatus: body.reviewStatus,
        reviewerId: user.id,
      },
      include: { options: { orderBy: { orderIndex: "asc" } }, key: true },
    });

    await audit({
      actorId: user.id,
      action: `exam.question.${body.reviewStatus.toLowerCase()}`,
      entityType: "Question",
      entityId: question.id,
      detail: { note: body.noteUr ?? undefined },
      ip: clientIp(request.headers),
    });

    return ok({ question });
  });
}
