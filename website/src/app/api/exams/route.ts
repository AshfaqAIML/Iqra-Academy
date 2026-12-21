import { prisma } from "@/server/db";
import { handle, ok } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { expireStaleAttempts } from "@/server/services/exams";

/** GET /api/exams — ACTIVE examinations with the caller's own attempt
 *  summaries (student exam list + attempt history, Prompt 9 §4/§6). */
export async function GET() {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    await expireStaleAttempts(user.id);

    const exams = await prisma.examination.findMany({
      where: { status: "ACTIVE" },
      include: {
        subject: true,
        program: true,
        chapter: true,
        attempts: { where: { userId: user.id }, orderBy: { startedAt: "desc" } },
      },
      orderBy: { createdAt: "asc" },
    });

    return ok({
      exams: exams.map((e) => {
        const finished = e.attempts.filter((a) => a.status !== "IN_PROGRESS");
        const best = finished.reduce<number | null>(
          (m, a) => (a.score !== null && (m === null || a.score > m) ? a.score : m),
          null,
        );
        const open = e.attempts.find((a) => a.status === "IN_PROGRESS");
        return {
          id: e.id,
          slug: e.slug,
          titleUr: e.titleUr,
          scope: e.scope,
          timeLimitMinutes: e.timeLimitMinutes,
          totalMarks: e.totalMarks,
          passingScore: e.passingScore,
          maxAttempts: e.maxAttempts,
          shuffleQuestions: e.shuffleQuestions,
          shuffleOptions: e.shuffleOptions,
          subjectNameUr: e.subject?.nameUr ?? null,
          subjectNameEn: e.subject?.nameEn ?? null,
          programTitleUr: e.program?.titleUr ?? null,
          programTitleEn: e.program?.titleEn ?? null,
          questionCount: ((e.questionSelection as { questionIds?: string[] } | null)?.questionIds ?? []).length,
          attemptsUsed: finished.length,
          bestScore: best,
          hasPassed: finished.some((a) => a.passed === true),
          openAttemptId: open?.id ?? null,
        };
      }),
    });
  });
}
