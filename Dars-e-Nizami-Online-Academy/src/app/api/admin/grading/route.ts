import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";
import { manualGradeSchema } from "@/lib/validation/assessment";
import { gradeRubricAnswer } from "@/server/services/grading";

/** POST /api/admin/grading — teacher grades one descriptive (RUBRIC) answer
 *  (exam.grade). The attempt finalises once every rubric answer is scored. */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "exam.grade");
    const body = manualGradeSchema.parse(await readJson(request));

    const graded = await gradeRubricAnswer(
      body.answerId,
      user.id,
      body.teacherScore,
      body.teacherFeedbackUr,
    );

    await audit({
      actorId: user.id,
      action: "exam.answer.grade",
      entityType: "StudentAnswer",
      entityId: body.answerId,
      detail: { score: body.teacherScore, max: graded.max },
      ip: clientIp(request.headers),
    });

    return ok(graded);
  });
}
