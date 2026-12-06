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
] as const;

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
