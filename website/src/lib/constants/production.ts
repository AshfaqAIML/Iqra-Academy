/**
 * Production engine constants (Prompt 12 — Classical Islamic Textbook and
 * Lesson Production Engine).
 *
 * These drive three things:
 *  1. The exercise taxonomy every lesson's exercise section must draw from
 *     (Part 4: eight exercise categories, not all memorisation).
 *  2. The quality gates a lesson must pass before it may be reported
 *     complete (Part 2: the section structure; Part 7: completeness rule).
 *  3. The chapter production lifecycle (Part 7: map topics → write lessons →
 *     verify coverage → report).
 */

/** Part 4 — the exercise categories (labelled on every exercise). The five
 *  upper-block categories beyond the original eight are the ones the
 *  Year-03 content authors already use (tafsir / usul exercises) — added
 *  here so the taxonomy matches what is actually published. */
export const EXERCISE_TYPES = [
  "BASIC_UNDERSTANDING", // بنیادی فہم
  "SHORT_ANSWER", // مختصر جواب
  "DETAILED_QUESTION", // تفصیلی سوال
  "ARABIC_TRANSLATION", // عربی ترجمہ کی مشق
  "TERMINOLOGY", // اصطلاحات کی مشق
  "COMPARISON", // موازنہ (فرق و تمییز کے سوالات)
  "COMPREHENSION", // فہمِ نص
  "SOURCE_CRITICISM", // تنقیدِ مصادر
  "CONTEXTUAL_ANALYSIS", // سیاق و سباق کا تجزیہ
  "GRAMMAR", // قواعد کی مشق
  "APPLICATION", // عملی تطبیق
  "MULTIPLE_CHOICE", // کثیر الاختیاری
  "ANSWER_KEY", // جامع جوابات و تشریحات
] as const;

export type ExerciseType = (typeof EXERCISE_TYPES)[number];

export const EXERCISE_TYPE_LABELS_UR: Record<ExerciseType, string> = {
  BASIC_UNDERSTANDING: "بنیادی فہم",
  SHORT_ANSWER: "مختصر جواب",
  DETAILED_QUESTION: "تفصیلی سوال",
  ARABIC_TRANSLATION: "عربی ترجمہ کی مشق",
  TERMINOLOGY: "اصطلاحات کی مشق",
  COMPARISON: "موازنہ",
  COMPREHENSION: "فہمِ نص",
  SOURCE_CRITICISM: "تنقیدِ مصادر",
  CONTEXTUAL_ANALYSIS: "سیاق و سباق کا تجزیہ",
  GRAMMAR: "قواعد کی مشق",
  APPLICATION: "عملی تطبیق",
  MULTIPLE_CHOICE: "کثیر الاختیاری",
  ANSWER_KEY: "جامع جوابات و تشریحات",
};

/**
 * Part 2 — the sections a full textbook-quality lesson must contain. The
 * Arabic-text sections are required only for subjects whose template includes
 * them (SUBJECT_SECTION_TEMPLATES in constants/content).
 */
export const LESSON_REQUIRED_SECTIONS = [
  "INTRODUCTION", // تمہید
  "OBJECTIVES", // مقاصدِ تعلیم
  "EXPLANATION", // تفصیلی تشریح
  "SUMMARY", // خلاصۂ سبق
  "EXERCISES", // مشقیں
  "REFERENCES", // حوالہ جات
] as const;

export type RequiredSectionKey = (typeof LESSON_REQUIRED_SECTIONS)[number];

/**
 * Part 4 — minimum exercise coverage: a complete lesson mixes categories; a
 * lesson whose exercises are all BASIC_UNDERSTANDING fails the variety gate.
 */
export const MIN_EXERCISE_TYPES_PER_LESSON = 4;
export const MIN_EXERCISES_PER_LESSON = 8;

/**
 * Part 5 — reference kinds: every citation states which of the five
 * provenance layers it belongs to (original text, published translation,
 * published commentary, Academy explanation, editorial note).
 */
export const PRODUCTION_REFERENCE_KINDS = [
  "ORIGINAL_TEXT",
  "PUBLISHED_TRANSLATION",
  "PUBLISHED_COMMENTARY",
  "ACADEMY_EXPLANATION",
  "EDITORIAL_NOTE",
] as const;

export type ProductionReferenceKind = (typeof PRODUCTION_REFERENCE_KINDS)[number];

export const REFERENCE_KIND_LABELS_UR: Record<ProductionReferenceKind, string> = {
  ORIGINAL_TEXT: "اصل متن",
  PUBLISHED_TRANSLATION: "شائع شدہ ترجمہ",
  PUBLISHED_COMMENTARY: "شائع شدہ شرح",
  ACADEMY_EXPLANATION: "اکادمی کی تشریح",
  EDITORIAL_NOTE: "ادارتی نوٹ",
};

/**
 * Part 7 — chapter production lifecycle. A chapter is only COMPLETE when
 * every required topic is covered by reviewed, published lessons.
 */
export const CHAPTER_PRODUCTION_STATUSES = [
  "NOT_STARTED", // کوئی سبق تیار نہیں
  "TOPICS_MAPPED", // موضوعات کی نقشہ بندی مکمل
  "IN_PRODUCTION", //اسباق زیرِ تکمیل
  "IN_REVIEW", // علمی/لسانی جائزے میں
  "COMPLETE", // مکمل — تمام موضوعات مغطا، سبق شائع
] as const;

export type ChapterProductionStatus = (typeof CHAPTER_PRODUCTION_STATUSES)[number];

export const CHAPTER_STATUS_LABELS_UR: Record<ChapterProductionStatus, string> = {
  NOT_STARTED: "آغاز نہیں ہوا",
  TOPICS_MAPPED: "موضوعات میپ شدہ",
  IN_PRODUCTION: "تیاری جاری",
  IN_REVIEW: "جائزے میں",
  COMPLETE: "مکمل",
};

/**
 * Derive a chapter's production status from its coverage data
 * (Part 7 completeness rule, computed — never stored as a claim).
 */
export function deriveChapterStatus(input: {
  requiredTopics: string[];
  coveredTopics: string[];
  lessonsTotal: number;
  lessonsPublished: number;
  lessonsUnderReview: number;
}): ChapterProductionStatus {
  if (input.lessonsTotal === 0) {
    return input.requiredTopics.length > 0 ? "TOPICS_MAPPED" : "NOT_STARTED";
  }
  const allCovered = input.requiredTopics.every((t) => input.coveredTopics.includes(t));
  if (allCovered && input.lessonsPublished > 0 && input.lessonsPublished === input.lessonsTotal) {
    return "COMPLETE";
  }
  if (input.lessonsUnderReview > 0) return "IN_REVIEW";
  return "IN_PRODUCTION";
}
