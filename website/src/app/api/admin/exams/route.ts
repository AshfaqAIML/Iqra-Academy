import { prisma } from "@/server/db";
import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import {
  examinationCreateSchema,
  examinationStatusSchema,
  questionCreateSchema,
} from "@/lib/validation/assessment";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/**
 * POST /api/admin/exams/questions — add a question to the bank
 * (with options + machine-readable answer key).
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "exam.create");
    const body = questionCreateSchema.parse(await readJson(request));

    const question = await prisma.question.create({
      data: {
        type: body.type,
        bodyUr: body.bodyUr,
        bodyAr: body.bodyAr,
        subjectId: body.subjectId,
        bookId: body.bookId,
        chapterId: body.chapterId,
        lessonId: body.lessonId,
        curriculumProgramId: body.curriculumProgramId,
        academicYearId: body.academicYearId,
        learningObjectiveUr: body.learningObjectiveUr,
        difficultyLevel: body.difficultyLevel,
        gradingMode: body.gradingMode,
        reviewerId: user.id,
        options: {
          create: body.options.map((o, i) => ({
            orderIndex: i + 1,
            optionTextUr: o.optionTextUr,
            optionTextAr: o.optionTextAr,
            isCorrect: o.isCorrect,
            matchingKey: o.matchingKey,
          })),
        },
      },
      include: { options: { orderBy: { orderIndex: "asc" } } },
    });

    // MATCHING protocol: the client sends pairs keyed by option POSITION
    // (1-based list order) — option ids are generated server-side. Resolve
    // positions to ids here so gradeAuto compares a stable id-keyed key.
    let correctAnswer = body.correctAnswer ?? null;
    if (body.type === "MATCHING" && correctAnswer && typeof correctAnswer === "object") {
      const pairs = (correctAnswer as { pairs?: Record<string, string | number> }).pairs;
      if (pairs) {
        const byPos = new Map(question.options.map((o) => [String(o.orderIndex), o.id]));
        const idSet = new Set(question.options.map((o) => o.id));
        const resolved: Record<string, string> = {};
        for (const [left, right] of Object.entries(pairs)) {
          const leftId = idSet.has(left) ? left : (byPos.get(String(left)) ?? byPos.get(String(Number(left))));
          const rightId = idSet.has(String(right))
            ? String(right)
            : (byPos.get(String(right)) ?? byPos.get(String(Number(right))));
          if (leftId && rightId) resolved[leftId] = rightId;
        }
        if (Object.keys(resolved).length === 0) {
          throw new ApiError(400, "MATCHING_PAIRS_INVALID", "جوڑیوں کی ترتیب درست نہیں");
        }
        correctAnswer = { ...(correctAnswer as object), pairs: resolved };
      }
    }

    await prisma.answerKey.create({
      data: {
        questionId: question.id,
        correctAnswer: correctAnswer as never,
        explanationUr: body.explanationUr,
      },
    });
    const withKey = { ...question, key: await prisma.answerKey.findUnique({ where: { questionId: question.id } }) };

    await audit({
      actorId: user.id,
      action: "exam.question.create",
      entityType: "Question",
      entityId: question.id,
      detail: { type: body.type },
      ip: clientIp(request.headers),
    });
    return ok({ question: withKey }, { status: 201 });
  });
}

/** PUT /api/admin/exams/questions — configure an examination (exam.create). */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "exam.create");
    const body = examinationCreateSchema.parse(await readJson(request));

    // Only APPROVED questions may be assembled into an examination —
    // unreviewed material is never treated as complete (project rule #19).
    const questions = await prisma.question.findMany({
      where: { id: { in: body.questionIds }, reviewStatus: "APPROVED" },
      select: { id: true, gradingMode: true },
    });
    if (questions.length !== body.questionIds.length) {
      throw new ApiError(400, "QUESTION_MISSING", "کوئی سوال موجود نہیں، مسترد ہے یا زیرِ مراجعہ ہے");
    }
    if (body.passingScore > body.totalMarks) {
      throw new ApiError(400, "PASSING_EXCEEDS_TOTAL", "نقبولی کے نمبر کل نمبروں سے زیادہ نہیں ہو سکتے");
    }

    const exam = await prisma.examination.create({
      data: {
        scope: body.scope,
        scopeId: body.scopeId,
        curriculumProgramId: body.curriculumProgramId,
        academicYearId: body.academicYearId,
        subjectId: body.subjectId,
        bookId: body.bookId,
        chapterId: body.chapterId,
        lessonId: body.lessonId,
        moduleId: body.moduleId,
        titleUr: body.titleUr,
        timeLimitMinutes: body.timeLimitMinutes,
        totalMarks: body.totalMarks,
        passingScore: body.passingScore,
        retakePolicyUr: body.retakePolicyUr,
        maxAttempts: body.maxAttempts,
        slug: body.slug,
        shuffleQuestions: body.shuffleQuestions,
        shuffleOptions: body.shuffleOptions,
        questionSelection: {
          questionIds: body.questionIds,
          ...(body.marks ? { marks: body.marks } : {}),
        } as never,
        status: body.status ?? "ACTIVE",
      },
    });

    await audit({
      actorId: user.id,
      action: "exam.create",
      entityType: "Examination",
      entityId: exam.id,
      detail: { scope: body.scope, questions: body.questionIds.length },
      ip: clientIp(request.headers),
    });
    return ok({ exam }, { status: 201 });
  });
}

/** PATCH /api/admin/exams/questions — change examination status. */
export async function PATCH(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "exam.create");
    const url = new URL(request.url);
    const examId = url.searchParams.get("id");
    if (!examId) throw new ApiError(400, "MISSING_ID", "امتحان کی id ضروری ہے");
    const body = examinationStatusSchema.parse(await readJson(request));

    const exam = await prisma.examination.update({
      where: { id: examId },
      data: { status: body.status },
    });
    await audit({
      actorId: user.id,
      action: "exam.status.change",
      entityType: "Examination",
      entityId: examId,
      detail: { status: body.status },
      ip: clientIp(request.headers),
    });
    return ok({ exam });
  });
}
