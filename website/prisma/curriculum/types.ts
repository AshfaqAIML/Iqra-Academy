/**
 * Curriculum specification types (Prompt 5 — year-by-year generation).
 *
 * These specs are the SOURCE MATERIAL for `prisma/populate-curriculum.ts`;
 * the database remains the single source for the website. All planning data
 * (hours, book scopes, exam structure) is labelled proposed (مجوزہ) on the
 * public pages until academic review — nothing here claims to be a verified
 * institutional syllabus unless an institutional source record says so.
 */

export interface BookSpec {
  /** Catalog book slug (src/data/books.ts — only real works). */
  slug: string;
  /** Scope of study, e.g. "مکمل کتاب" or "منتخب ابواب". */
  scopeUr: string;
}

export interface SubjectSpec {
  /** Subject slug from the global 22-subject taxonomy. */
  slug: string;
  objectivesUr: string;
  hours: number;
  assessmentUr: string;
  /** Subject slugs that must appear in an EARLIER year (or earlier order in
   *  the same year) of the SAME programme — prerequisite mapping. */
  prereqs?: string[];
  books?: BookSpec[];
}

export interface YearSpec {
  objectivesUr: string;
  revisionUnitsUr: string;
  examinationsUr: string;
  completionCriteriaUr: string;
  totalLearningHours: number;
  subjects: SubjectSpec[];
}

export interface ProgrammeSpec {
  /** Routing slug: three-year | five-year | seven-year | eight-year | fifteen-year */
  slug: string;
  entryRequirementsUr: string;
  depthOfStudyUr: string;
  completionRequirementsUr: string;
  /** Prompt 11 §6 — exactly what this pathway's syllabus covers. */
  coveredScopeUr?: string;
  /** Prompt 11 §6 — exactly what this pathway does NOT cover. */
  notCoveredUr?: string;
  years: YearSpec[];
}

/** Shared exam/revision phrasing constants to keep the corpus consistent. */
export const EXAM_INTERNAL = (terms: string) =>
  `ہر سبق کے بعد مشق، ہر باب پر داخلی جانچ، اور سال میں دو بار داخلی امتحانات (${terms})۔`;
export const EXAM_ANNUAL = (papers: string) =>
  `سالانہ امتحان: ${papers}۔ نتیجے میں سال کی تکمیل کا فیصلہ ہوتا ہے۔`;
export const REVISION_UNITS = (focus: string) =>
  `ہر مضمون کے اختتام پر ایک مراجعہ یونٹ، اور سال کے آخر میں مجموعی مراجعہ (${focus})۔`;
export const COMPLETION = (criteria: string) =>
  `سال کی تکمیل: ${criteria}`;
