import { z } from "zod";
import { ENROLLMENT_STATUSES } from "@/lib/constants/learning";

export const enrollSchema = z.object({
  curriculumProgramId: z.string().min(1),
  startYearNumber: z.number().int().min(1).max(20).default(1),
});

export const enrollmentStatusSchema = z.object({
  enrollmentId: z.string().min(1),
  status: z.enum(ENROLLMENT_STATUSES),
});

/**
 * Lesson completion — explicit student action only
 * (DATABASE_ARCHITECTURE §1.3: opening a lesson is not completing it).
 */
export const lessonCompleteSchema = z.object({
  lessonId: z.string().min(1),
  secondsSpent: z.number().int().min(0).max(60 * 60 * 8).optional(),
});

export const lessonProgressSchema = z.object({
  lessonId: z.string().min(1),
  secondsSpent: z.number().int().min(0).max(60 * 60 * 8).default(0),
  lastSeenBlock: z.number().int().min(0).optional(),
});

export const noteUpsertSchema = z.object({
  lessonId: z.string().min(1),
  blockOrderIndex: z.number().int().min(0).optional(),
  bodyUr: z.string().trim().min(1, "نوٹ خالی نہیں").max(10_000),
});

export const bookmarkUpsertSchema = z.object({
  // Prompt 7 §7 passage highlights; Prompt 8 §5 revision list rides on kind=REVISION
  kind: z.enum(["BOOKMARK", "HIGHLIGHT", "REVISION"]).default("BOOKMARK"),
  lessonId: z.string().min(1),
  blockOrderIndex: z.number().int().min(0).default(0),
  noteUr: z.string().max(1000).optional(),
});

export const studyGoalSchema = z.object({
  targetLessonsPerDay: z.number().int().min(1).max(50).optional(),
  targetLessonsPerWeek: z.number().int().min(1).max(300).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
});

/** Prompt 8 §7 — study planner upsert (daily/weekly targets for the active goal). */
export const goalUpsertSchema = z
  .object({
    targetLessonsPerDay: z.number().int().min(1, "روزانہ ہدف کم از کم ۱").max(50).optional(),
    targetLessonsPerWeek: z.number().int().min(1, "ہفتہ وار ہدف کم از کم ۱").max(300).optional(),
  })
  .refine((v) => v.targetLessonsPerDay !== undefined || v.targetLessonsPerWeek !== undefined, {
    message: "کم از کم ایک ہدف مقرر کیجیے",
  });

/** Prompt 8 §6 — Arabic vocabulary notebook record. */
export const vocabularyUpsertSchema = z.object({
  wordAr: z.string().trim().min(1, "عربی لفظ لکھیے").max(200),
  meaningUr: z.string().trim().min(1, "اردو معنی لکھیے").max(2000),
  meaningEn: z.string().trim().max(500).optional(),
  rootLetters: z.string().trim().max(50).optional(),
  grammaticalCategory: z.string().trim().max(100).optional(),
  sourceLessonId: z.string().min(1).optional(),
  glossaryEntryId: z.string().min(1).optional(),
  personalNoteUr: z.string().trim().max(4000).optional(),
});
