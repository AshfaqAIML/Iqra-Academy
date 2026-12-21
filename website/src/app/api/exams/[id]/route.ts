import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { rateLimit, clientIp } from "@/server/rate-limit";
import { audit } from "@/server/audit";
import {
  startAttempt,
  autosaveAttempt,
  attemptView,
  attemptResultView,
} from "@/server/services/exams";
import { submitAttempt } from "@/server/services/grading";
import { attemptSubmitSchema } from "@/lib/validation/assessment";

interface Params {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/exams/[id] — an ACTIVE examination (by id or slug) with the
 * student's OWN attempts, the open attempt for resume, and the last finished
 * attempt's detailed result (feedback + explanations).
 */
export async function GET(_request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { id } = await params;

    const exam = await prisma.examination.findFirst({
      where: { OR: [{ id }, { slug: id }], status: "ACTIVE" },
    });
    if (!exam) throw new ApiError(404, "NOT_FOUND", "امتحان موجود نہیں یا غیر فعال ہے");

    const attempts = await prisma.studentAttempt.findMany({
      where: { userId: user.id, examinationId: exam.id },
      orderBy: { startedAt: "desc" },
    });
    const open = attempts.find((a) => a.status === "IN_PROGRESS");
    const lastFinished = attempts.find((a) => a.status !== "IN_PROGRESS");

    const [openAttempt, lastResult] = await Promise.all([
      open ? attemptView(open.id) : Promise.resolve(null),
      lastFinished ? attemptResultView(lastFinished.id, user.id) : Promise.resolve(null),
    ]);

    return ok({
      exam,
      attempts: attempts.map((a) => ({
        id: a.id,
        attemptNumber: a.attemptNumber,
        startedAt: a.startedAt.toISOString(),
        submittedAt: a.submittedAt?.toISOString() ?? null,
        status: a.status,
        score: a.score,
        passed: a.passed,
      })),
      openAttempt,
      lastResult,
    });
  });
}

/**
 * POST /api/exams/[id] — start (or resume) an attempt. Questions resolve from
 * the exam's APPROVED selection; per-attempt order is randomised; the answer
 * key is stripped server-side and NEVER sent to the client.
 */
export async function POST(request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { id } = await params;

    const limit = rateLimit(`attempt:${user.id}`, 20, 3600);
    if (!limit.allowed) {
      throw new ApiError(429, "RATE_LIMITED", "بہت زیادہ کوششیں — ایک گھنٹے بعد کوشش کیجیے");
    }

    const { attempt, examination, resumed } = await startAttempt(user.id, id);

    await audit({
      actorId: user.id,
      action: resumed ? "exam.attempt.resume" : "exam.attempt.start",
      entityType: "StudentAttempt",
      entityId: attempt?.id ?? examination.id,
      ip: clientIp(request.headers),
    });

    return ok(
      {
        attempt,
        examination: {
          id: examination.id,
          slug: examination.slug,
          titleUr: examination.titleUr,
          timeLimitMinutes: examination.timeLimitMinutes,
          totalMarks: examination.totalMarks,
          passingScore: examination.passingScore,
          shuffleQuestions: examination.shuffleQuestions,
          shuffleOptions: examination.shuffleOptions,
          maxAttempts: examination.maxAttempts,
        },
        resumed,
      },
      { status: resumed ? 200 : 201 },
    );
  });
}

/** PATCH /api/exams/[id] — autosave answers of the open attempt (§4/§8). */
export async function PATCH(request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { id } = await params;
    const body = attemptSubmitSchema.parse(await readJson(request));
    const saved = await autosaveAttempt(user.id, id, body.answers);
    return ok(saved);
  });
}

/** PUT /api/exams/[id] — submit the open attempt: answers in the body,
 *  auto-graded immediately; descriptive answers await teacher grading. */
export async function PUT(request: Request, { params }: Params) {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    const { id } = await params;
    const body = attemptSubmitSchema.parse(await readJson(request));

    const attempt = await prisma.studentAttempt.findFirst({
      where: {
        examination: { OR: [{ id }, { slug: id }] },
        userId: user.id,
        status: "IN_PROGRESS",
      },
    });
    if (!attempt) throw new ApiError(404, "NOT_FOUND", "کوئی جاری کوشش موجود نہیں");

    for (const a of body.answers) {
      await prisma.studentAnswer.updateMany({
        where: { attemptId: attempt.id, questionId: a.questionId },
        data: { answer: (a.answer ?? undefined) as never },
      });
    }

    const result = await submitAttempt(attempt.id, user.id);
    const detail = await attemptResultView(attempt.id, user.id);

    await audit({
      actorId: user.id,
      action: "exam.attempt.submit",
      entityType: "StudentAttempt",
      entityId: attempt.id,
      detail: { score: result.score, passed: result.passed },
      ip: clientIp(request.headers),
    });

    return ok({ result, detail });
  });
}
