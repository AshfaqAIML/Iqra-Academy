/** Assessment constants — scopes, 16 question types, grading. */
export const EXAMINATION_SCOPES = [
  "LESSON",
  "CHAPTER",
  "MODULE",
  "SUBJECT",
  "BOOK",
  "YEAR",
  "FINAL",
] as const;
export const EXAMINATION_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;

/** The 16 question types (DATABASE_ARCHITECTURE.md §2.6). */
export const QUESTION_TYPES = [
  "MCQ",
  "MULTI_SELECT",
  "TRUE_FALSE",
  "FILL_BLANK",
  "MATCHING",
  "SHORT_ANSWER",
  "LONG_ANSWER",
  "TRANSLATION_AR_UR",
  "TRANSLATION_UR_AR",
  "ARABIC_GRAMMATICAL_ANALYSIS",
  "IRAB",
  "SARF_CONJUGATION",
  "FIQH_PROBLEM_SOLVING",
  "HADITH_EXPLANATION",
  "QURANIC_VOCABULARY",
  "ESSAY",
] as const;

/** AUTO types are machine-gradable; RUBRIC types require teacher grading. */
export const AUTO_GRADED_QUESTION_TYPES = new Set<string>([
  "MCQ",
  "MULTI_SELECT",
  "TRUE_FALSE",
  "FILL_BLANK",
  "MATCHING",
]);

export const GRADING_MODES = ["AUTO", "RUBRIC"] as const;
export const ATTEMPT_STATUSES = ["IN_PROGRESS", "SUBMITTED", "GRADED"] as const;
