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

/**
 * AUTO types are machine-gradable (gradeAuto has a branch for each); RUBRIC
 * types require teacher grading. TRANSLATION_AR_UR / QURANIC_VOCABULARY are
 * AUTO only when a single fixed text phrase is expected — passage-level work
 * is seeded as RUBRIC and stays teacher-graded.
 */
export const AUTO_GRADED_QUESTION_TYPES = new Set<string>([
  "MCQ",
  "MULTI_SELECT",
  "TRUE_FALSE",
  "FILL_BLANK",
  "MATCHING",
  "TRANSLATION_AR_UR",
  "QURANIC_VOCABULARY",
]);

export const GRADING_MODES = ["AUTO", "RUBRIC"] as const;
export const ATTEMPT_STATUSES = ["IN_PROGRESS", "SUBMITTED", "GRADED"] as const;

/** Prompt 9 §7 — platform learning-completion certificate scopes. These are
 *  Academy-issued completion records, NOT recognised institutional sanads,
 *  degrees or Ijazah (stated on every certificate and the verification page). */
export const CERTIFICATE_SCOPE_TYPES = ["PROGRAM", "SUBJECT", "BOOK"] as const;

/** Server-side grace beyond the configured time limit before an attempt is
 *  auto-finalised with whatever answers are saved (network latency buffer). */
export const ATTEMPT_GRACE_SECONDS = 90;

/** Per-question marks allocation default: totalMarks split evenly, the
 *  remainder going to the last question (questionSelection.marks overrides). */
export function questionMarksFor(
  questionIds: readonly string[],
  totalMarks: number,
  marks?: Record<string, number>,
): Record<string, number> {
  const out: Record<string, number> = {};
  if (questionIds.length === 0) return out;
  if (marks) {
    for (const id of questionIds) out[id] = Math.max(1, marks[id] ?? 1);
    return out;
  }
  const base = Math.max(1, Math.floor(totalMarks / questionIds.length));
  let assigned = 0;
  for (const id of questionIds) {
    out[id] = base;
    assigned += base;
  }
  out[questionIds[questionIds.length - 1]] += Math.max(0, totalMarks - assigned);
  return out;
}
