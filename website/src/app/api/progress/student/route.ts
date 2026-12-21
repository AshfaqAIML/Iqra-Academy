import { handle, ok, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { teacherStudentSummary } from "@/server/queries/student";

/**
 * GET /api/progress/student?userId= — teacher-facing student progress.
 * Prompt 8 §8: teachers may see student progress ONLY where authorised —
 * this route requires the `progress.view.others` permission (TEACHER,
 * ACADEMIC_DIRECTOR, SUPER_ADMIN) and never exposes private notes or
 * vocabulary contents, only progress counts.
 */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "progress.view.others");
    const studentId = new URL(request.url).searchParams.get("userId");
    if (!studentId) throw new ApiError(400, "MISSING_ID", "طالب علم کی userId ضروری ہے");

    const summary = await teacherStudentSummary(studentId);
    if (!summary) throw new ApiError(404, "NOT_FOUND", "طالب علم موجود نہیں");
    return ok(summary);
  });
}
