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
        key: {
          create: {
            correctAnswer: (body.correctAnswer ?? null) as never,
            explanationUr: body.explanationUr,
          },
        },
      },
      include: { options: true, key: true },
    });

    await audit({
      actorId: user.id,
      action: "exam.question.create",
      entityType: "Question",
      entityId: question.id,
      detail: { type: body.type },
      ip: clientIp(request.headers),
    });
    return ok({ question }, { status: 201 });
  });
}

/** PUT /api/admin/exams/questions — configure an examination (exam.create). */
export async function PUT(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "exam.create");
    const body = examinationCreateSchema.parse(await readJson(request));

    const questions = await prisma.question.findMany({
      where: { id: { in: body.questionIds }, reviewStatus: { not: "REJECTED" } },
      select: { id: true, gradingMode: true },
    });
    if (questions.length !== body.questionIds.length) {
      throw new ApiError(400, "QUESTION_MISSING", "کوئی سوال موجود نہیں یا مسترد ہے");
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
        shuffleQuestions: body.shuffleQuestions,
        shuffleOptions: body.shuffleOptions,
        questionSelection: { questionIds: body.questionIds } as never,
        status: "ACTIVE",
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
