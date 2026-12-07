/**
 * Content constants — block types, publication state machine, review lifecycle.
 */

/** Typed lesson content blocks (DATABASE_ARCHITECTURE.md §2.4). */
export const LESSON_BLOCK_TYPES = [
  "ARABIC_PASSAGE",
  "URDU_TRANSLATION",
  "EXPLANATION_UR",
  "EXAMPLE",
  "TABLE",
  "DEFINITION",
  "EXERCISE",
  "GLOSSARY",
  "SUMMARY",
  "CALLOUT",
  "FOOTNOTE",
  "REFERENCE",
  "EDITOR_NOTE",
  "VIDEO",
  "IMAGE",
  "ATTACHMENT",
  "MATH",
  "NARRATORS",
] as const;

/**
 * The 19-section lesson structure (Prompt 7 §4). Blocks carry a sectionKey;
 * the reader groups them into these ordered sections. Sections are
 * configurable per subject (SUBJECT_SECTION_TEMPLATES).
 */
export const LESSON_SECTION_KEYS = [
  "TITLE", // سبق کا عنوان — the lesson title itself, never a block section
  "INTRODUCTION", // تمہید
  "OBJECTIVES", // مقاصدِ تعلیم
  "PREREQUISITES", // سابقہ معلومات
  "ARABIC_TEXT", // اصل عربی عبارت
  "TRANSLATION", // اردو ترجمہ
  "EXPLANATION", // تفصیلی اردو تشریح
  "TERMS", // اہم اصطلاحات
  "VOCABULARY", // لغوی وضاحت
  "ANALYSIS", // قواعد اور علمی تحلیل
  "EXAMPLES", // مثالیں
  "APPLICATIONS", // عملی تطبیقات
  "DISCUSSIONS", // اہم علمی مباحث
  "SUMMARY", // سبق کا خلاصہ
  "QUESTIONS", // سوالات
  "EXERCISES", // مشقیں
  "REFERENCES", // حوالہ جات
  "FURTHER_READING", // مزید مطالعہ
  "OPTIONAL_VIDEO", // اختیاری ویڈیو
] as const;

export type LessonSectionKey = (typeof LESSON_SECTION_KEYS)[number];

export const LESSON_SECTION_LABELS_UR: Record<LessonSectionKey, string> = {
  TITLE: "سبق کا عنوان",
  INTRODUCTION: "تمہید",
  OBJECTIVES: "مقاصدِ تعلیم",
  PREREQUISITES: "سابقہ معلومات",
  ARABIC_TEXT: "اصل عربی عبارت",
  TRANSLATION: "اردو ترجمہ",
  EXPLANATION: "تفصیلی اردو تشریح",
  TERMS: "اہم اصطلاحات",
  VOCABULARY: "لغوی وضاحت",
  ANALYSIS: "قواعد اور علمی تحلیل",
  EXAMPLES: "مثالیں",
  APPLICATIONS: "عملی تطبیقات",
  DISCUSSIONS: "اہم علمی مباحث",
  SUMMARY: "سبق کا خلاصہ",
  QUESTIONS: "سوالات",
  EXERCISES: "مشقیں",
  REFERENCES: "حوالہ جات",
  FURTHER_READING: "مزید مطالعہ",
  OPTIONAL_VIDEO: "اختیاری ویڈیو",
};

/** Which block types belong in which section (admin hint + reader fallback). */
export const SECTION_BLOCK_TYPES: Partial<Record<LessonSectionKey, string[]>> = {
  INTRODUCTION: ["EXPLANATION_UR", "EDITOR_NOTE"],
  OBJECTIVES: ["EXPLANATION_UR", "CALLOUT"],
  PREREQUISITES: ["EXPLANATION_UR", "CALLOUT"],
  ARABIC_TEXT: ["ARABIC_PASSAGE", "NARRATORS"],
  TRANSLATION: ["URDU_TRANSLATION"],
  EXPLANATION: ["EXPLANATION_UR", "CALLOUT", "FOOTNOTE"],
  TERMS: ["DEFINITION", "GLOSSARY"],
  VOCABULARY: ["GLOSSARY", "DEFINITION"],
  ANALYSIS: ["EXPLANATION_UR", "TABLE", "MATH", "IMAGE"],
  EXAMPLES: ["EXAMPLE", "TABLE"],
  APPLICATIONS: ["EXPLANATION_UR", "CALLOUT"],
  DISCUSSIONS: ["EXPLANATION_UR", "CALLOUT"],
  SUMMARY: ["SUMMARY"],
  QUESTIONS: ["EXERCISE"],
  EXERCISES: ["EXERCISE", "TABLE"],
  REFERENCES: ["REFERENCE", "FOOTNOTE"],
  FURTHER_READING: ["REFERENCE"],
  OPTIONAL_VIDEO: ["VIDEO"],
};

/**
 * Subject-group section templates (Prompt 7 §4/§6): the reader orders and
 * emphasises these sections per subject; the admin editor suggests them.
 * A template is the recommended structure, not a hard restriction.
 */
export const SUBJECT_SECTION_TEMPLATES: Record<string, LessonSectionKey[]> = {
  QURAN: ["INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "ARABIC_TEXT", "TRANSLATION", "VOCABULARY", "EXPLANATION", "TERMS", "ANALYSIS", "EXAMPLES", "APPLICATIONS", "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES", "FURTHER_READING", "OPTIONAL_VIDEO"],
  ARABIC: ["INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "ARABIC_TEXT", "TRANSLATION", "VOCABULARY", "EXPLANATION", "TERMS", "ANALYSIS", "EXAMPLES", "APPLICATIONS", "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES", "FURTHER_READING", "OPTIONAL_VIDEO"],
  AQEEDAH: ["INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "ARABIC_TEXT", "TRANSLATION", "TERMS", "EXPLANATION", "ANALYSIS", "EXAMPLES", "APPLICATIONS", "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES", "FURTHER_READING", "OPTIONAL_VIDEO"],
  FIQH: ["INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "ARABIC_TEXT", "TRANSLATION", "TERMS", "EXPLANATION", "ANALYSIS", "EXAMPLES", "APPLICATIONS", "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES", "FURTHER_READING", "OPTIONAL_VIDEO"],
  HADITH: ["INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "ARABIC_TEXT", "TRANSLATION", "TERMS", "EXPLANATION", "ANALYSIS", "EXAMPLES", "APPLICATIONS", "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES", "FURTHER_READING", "OPTIONAL_VIDEO"],
  LOGIC: ["INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "TERMS", "EXPLANATION", "ANALYSIS", "EXAMPLES", "APPLICATIONS", "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES", "FURTHER_READING", "OPTIONAL_VIDEO"],
  HISTORY: ["INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "TERMS", "EXPLANATION", "EXAMPLES", "APPLICATIONS", "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES", "FURTHER_READING", "OPTIONAL_VIDEO"],
  ETHICS: ["INTRODUCTION", "OBJECTIVES", "PREREQUISITES", "ARABIC_TEXT", "TRANSLATION", "TERMS", "EXPLANATION", "EXAMPLES", "APPLICATIONS", "DISCUSSIONS", "SUMMARY", "QUESTIONS", "EXERCISES", "REFERENCES", "FURTHER_READING", "OPTIONAL_VIDEO"],
};

/**
 * Copy-permission notices for Arabic source text (Prompt 7 §2): PUBLIC_DOMAIN
 * copies with automatic attribution; LICENSED shows a usage notice;
 * RESEARCHING shows a pending-verification notice.
 */
export const COPY_PERMISSION_NOTICES_UR: Record<string, string> = {
  PUBLIC_DOMAIN: "یہ عربی متن عام (پبلک ڈومین) ہے — نقل کی اجازت ہے، حوالہ خودکار شامل ہوگا۔",
  LICENSED: "یہ متن لائسنس یافتہ اشاعت سے ہے — نقل صرف ذاتی مطالعے کے لیے۔",
  RESEARCHING: "اس متن کے حقوق کی تحقیق جاری ہے — نقل صرف ذاتی مطالعے تک محدود رکھیے۔",
};

/**
 * Lesson publication state machine (DATABASE_ARCHITECTURE.md §4).
 * Both academic and language approvals are required before APPROVED;
 * corrections return a NEW draft version — published content is never
 * silently overwritten.
 */
export const PUBLICATION_STATES = [
  "DRAFT",
  "SUBMITTED_FOR_REVIEW",
  "ACADEMIC_REVIEW",
  "LANGUAGE_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "RETIRED",
] as const;

export const PUBLICATION_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ["SUBMITTED_FOR_REVIEW"],
  SUBMITTED_FOR_REVIEW: ["ACADEMIC_REVIEW", "DRAFT"],
  ACADEMIC_REVIEW: ["LANGUAGE_REVIEW", "DRAFT"],
  LANGUAGE_REVIEW: ["APPROVED", "DRAFT"],
  APPROVED: ["PUBLISHED", "DRAFT"],
  PUBLISHED: ["RETIRED"],
  RETIRED: [],
};

export const REVIEW_TYPES = ["ACADEMIC", "LANGUAGE_AR", "LANGUAGE_UR"] as const;
export const REVIEW_OUTCOMES = ["APPROVED", "REJECTED", "CORRECTIONS_REQUESTED"] as const;
export const REVIEW_ASSIGNMENT_STATUSES = ["PENDING", "ASSIGNED", "COMPLETED"] as const;
export const REVIEW_COMMENT_TYPES = [
  "TRANSLATION_CHECK",
  "QUOTATION_CHECK",
  "CITATION_CHECK",
  "COPYRIGHT_CHECK",
  "GENERAL",
] as const;

export const VERIFICATION_STATUSES = ["PENDING", "VERIFIED", "RESEARCHING"] as const;
export const APPROVAL_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export const ORIGINAL_LANGUAGES = ["ARABIC", "PERSIAN", "URDU"] as const;
export const COPYRIGHT_STATUSES = ["PUBLIC_DOMAIN", "LICENSED", "RESEARCHING"] as const;
export const BOOK_REFERENCE_TYPES = [
  "EDITION_SCAN",
  "PUBLISHER_PAGE",
  "CATALOGUE",
  "LIBRARY_RECORD",
] as const;
export const TEXT_DIRECTIONS = ["rtl", "ltr"] as const;
