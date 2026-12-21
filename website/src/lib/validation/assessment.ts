import { z } from "zod";
import {
  EXAMINATION_SCOPES,
  EXAMINATION_STATUSES,
  QUESTION_TYPES,
  AUTO_GRADED_QUESTION_TYPES,
  GRADING_MODES,
  CERTIFICATE_SCOPE_TYPES,
} from "@/lib/constants/assessment";

export const examinationCreateSchema = z.object({
  scope: z.enum(EXAMINATION_SCOPES),
  scopeId: z.string().optional(),
  curriculumProgramId: z.string().optional(),
  academicYearId: z.string().optional(),
  subjectId: z.string().optional(),
  bookId: z.string().optional(),
  chapterId: z.string().optional(),
  lessonId: z.string().optional(),
  moduleId: z.string().optional(),
  titleUr: z.string().trim().min(3, "عنوان کم از کم ۳ حروف"),
  timeLimitMinutes: z.number().int().min(1).max(600),
  totalMarks: z.number().int().min(1).max(1000),
  passingScore: z.number().int().min(1).max(1000),
  retakePolicyUr: z.string().optional(),
  /** Prompt 9 §4 — 0 means unlimited attempts. */
  maxAttempts: z.number().int().min(0).max(100).default(0),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug چھوٹے حروف، اعداد اور خطِ تیر سے")
    .optional(),
  shuffleQuestions: z.boolean().default(true),
  shuffleOptions: z.boolean().default(true),
  /** Question selection from the bank: ids only (server resolves). */
  questionIds: z.array(z.string().min(1)).min(1, "کم از کم ایک سوال"),
  /** Optional per-question marks (default: totalMarks split evenly). */
  marks: z.record(z.string(), z.number().int().min(1)).optional(),
  status: z.enum(EXAMINATION_STATUSES).default("ACTIVE"),
});

export const examinationStatusSchema = z.object({
  status: z.enum(EXAMINATION_STATUSES),
});

export const optionSchema = z.object({
  optionTextUr: z.string().trim().min(1, "متبادل خالی نہیں"),
  optionTextAr: z.string().optional(),
  isCorrect: z.boolean().default(false),
  matchingKey: z.string().optional(),
});

export const questionCreateSchema = z
  .object({
    type: z.enum(QUESTION_TYPES),
    bodyUr: z.string().trim().min(3, "سوال کم از کم ۳ حروف"),
    bodyAr: z.string().nullish(),
    subjectId: z.string().nullish(),
    bookId: z.string().nullish(),
    chapterId: z.string().nullish(),
    lessonId: z.string().nullish(),
    curriculumProgramId: z.string().nullish(),
    academicYearId: z.string().nullish(),
    learningObjectiveUr: z.string().nullish(),
    difficultyLevel: z.number().int().min(1).max(5).default(1),
    gradingMode: z.enum(GRADING_MODES).default("AUTO"),
    options: z.array(optionSchema).default([]),
    /** structured correct answer for AUTO grading */
    correctAnswer: z.unknown().optional(),
    explanationUr: z.string().trim().min(3, "وضاحت کم از کم ۳ حروف"),
  })
  .refine((q) => q.gradingMode !== "AUTO" || AUTO_GRADED_QUESTION_TYPES.has(q.type) || q.correctAnswer !== undefined, {
    message: "خودکار تصحیح کے لیے درست جواب یا خودکار قابل قسم ضروری ہے",
    path: ["correctAnswer"],
  })
  .refine((q) => (q.type === "MCQ" ? q.options.length >= 2 : true), {
    message: "متبادل سوال کے لیے کم از کم دو متبادل",
    path: ["options"],
  });

/** Student submits an attempt: answers keyed by question id. */
export const attemptStartSchema = z.object({
  examinationId: z.string().min(1),
});

export const attemptSubmitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        answer: z.unknown(),
      }),
    )
    .min(1, "کم از کم ایک جواب"),
});



/** Prompt 9 §4 — autosave answers mid-attempt (same shape as submit). */
export const attemptAutosaveSchema = attemptSubmitSchema;

/** Academic reviewer approves / rejects a bank question (review.academic). */
export const questionReviewSchema = z.object({
  questionId: z.string().min(1),
  reviewStatus: z.enum(["APPROVED", "REJECTED"]),
  noteUr: z.string().optional(),
});

/** Teacher grades a descriptive (RUBRIC) answer (exam.grade). Score bound is
 *  validated against the question's allocated marks at the API layer. */
export const manualGradeSchema = z.object({
  answerId: z.string().min(1),
  teacherScore: z.number().int().min(0).max(1000),
  teacherFeedbackUr: z.string().optional(),
});

/** Issue a platform learning-completion certificate (exam.grade). */
export const certificateIssueSchema = z.object({
  userId: z.string().min(1),
  scopeType: z.enum(CERTIFICATE_SCOPE_TYPES),
  curriculumProgramId: z.string().optional(),
  subjectId: z.string().optional(),
  bookId: z.string().optional(),
  examinationId: z.string().optional(),
  titleUr: z.string().trim().min(3, "عنوان کم از کم ۳ حروف"),
  titleEn: z.string().trim().min(3, "Title at least 3 characters"),
});

export const certificateRevokeSchema = z.object({
  certificateId: z.string().min(1),
});
