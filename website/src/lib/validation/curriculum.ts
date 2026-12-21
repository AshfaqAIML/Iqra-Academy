import { z } from "zod";
import {
  VARIANT_KEYS,
  PROGRAM_FAMILIES,
  PROGRAM_CLASSIFICATIONS,
  STAGE_KEYS,
  INSTITUTION_TYPES,
  AUTHORITY_TYPES,
  CURRICULUM_VERSION_STATUSES,
  PREREQUISITE_TYPES,
} from "@/lib/constants/curriculum";
import { VERIFICATION_STATUSES } from "@/lib/constants/content";

export const programCreateSchema = z.object({
  familyKey: z.enum(
    Object.keys(PROGRAM_FAMILIES) as [keyof typeof PROGRAM_FAMILIES, ...Array<keyof typeof PROGRAM_FAMILIES>],
  ),
  variantKey: z.enum(VARIANT_KEYS).default("STANDARD"),
  titleUr: z.string().trim().min(3, "عنوان کم از کم ۳ حروف"),
  titleEn: z.string().trim().min(3),
  durationYears: z.number().int().min(1, "مدت کم از کم ۱ سال").max(20, "مدت زیادہ سے زیادہ ۲۰ سال"),
  classification: z.enum(PROGRAM_CLASSIFICATIONS),
  recognitionStatusUr: z.string().optional(),
  descriptionUr: z.string().trim().min(20, "تفصیل کم از کم ۲۰ حروف"),
  structureStatusUr: z.string().optional(),
});

export const stageCreateSchema = z.object({
  programId: z.string().min(1),
  stageKey: z.enum(STAGE_KEYS),
  titleUr: z.string().trim().min(3),
  orderIndex: z.number().int().min(1),
  descriptionUr: z.string().optional(),
});

export const yearCreateSchema = z.object({
  programId: z.string().min(1),
  yearNumber: z.number().int().min(1).max(20),
  titleUr: z.string().trim().min(3),
  stageId: z.string().optional(),
  focusUr: z.string().optional(),
  objectivesUr: z.string().optional(),
  completionCriteriaUr: z.string().optional(),
});

export const mappingCreateSchema = z.object({
  academicYearId: z.string().min(1),
  subjectId: z.string().min(1),
  objectivesUr: z.string().optional(),
  learningHours: z.number().int().min(0).max(2000).optional(),
  assessmentRequirementsUr: z.string().optional(),
  sortOrder: z.number().int().min(0).default(0),
});

export const prerequisiteCreateSchema = z.object({
  mappingId: z.string().min(1),
  prerequisiteMappingId: z.string().min(1),
  type: z.enum(PREREQUISITE_TYPES).default("SUBJECT"),
  noteUr: z.string().optional(),
});

/** Programme-specific use of a SHARED book (the architectural rule). */
export const programBookMappingSchema = z.object({
  subjectMappingId: z.string().min(1),
  bookId: z.string().min(1),
  isPrimary: z.boolean().default(true),
  orderIndex: z.number().int().min(0).default(0),
  objectivesUr: z.string().optional(),
  /** Chapter coverage is mapping-owned: same book, different chapters. */
  chapterIds: z.array(z.string().min(1)).default([]),
  lessonsPolicyUr: z.string().optional(),
});

export const versionCreateSchema = z.object({
  programId: z.string().min(1),
  versionLabel: z.string().trim().min(1),
  authorityId: z.string().optional(),
  notesUr: z.string().optional(),
});

export const versionStatusSchema = z.object({
  status: z.enum(CURRICULUM_VERSION_STATUSES),
});

export const institutionCreateSchema = z.object({
  nameUr: z.string().trim().min(2),
  nameEn: z.string().trim().min(2),
  instType: z.enum(INSTITUTION_TYPES),
  sourceUrl: z.url().optional(),
  notesUr: z.string().optional(),
});

export const authorityCreateSchema = z.object({
  authorityType: z.enum(AUTHORITY_TYPES),
  institutionId: z.string().optional(),
  evidenceUr: z.string().optional(),
});

/* ---------- Prompt 5 — management extensions ---------- */

/** PUT /api/admin/curriculum/years — year curriculum fields. */
export const yearUpdateSchema = z.object({
  id: z.string().min(1),
  titleUr: z.string().trim().min(2, "عنوان کم از کم ۲ حروف").optional(),
  focusUr: z.string().optional(),
  objectivesUr: z.string().optional(),
  revisionUnitsUr: z.string().optional(),
  examinationsUr: z.string().optional(),
  completionCriteriaUr: z.string().optional(),
  totalLearningHours: z.number().int().min(1).max(5000).optional(),
});

/** PUT /api/admin/curriculum/programs — programme comparison fields. */
export const programUpdateSchema = z.object({
  id: z.string().min(1),
  durationYears: z.number().int().min(1).max(20).optional(),
  titleUr: z.string().trim().min(2).optional(),
  titleEn: z.string().trim().min(2).optional(),
  descriptionUr: z.string().optional(),
  targetLearnerUr: z.string().optional(),
  academicLevelUr: z.string().optional(),
  entryRequirementsUr: z.string().optional(),
  depthOfStudyUr: z.string().optional(),
  completionRequirementsUr: z.string().optional(),
  recognitionStatusUr: z.string().optional(),
  structureStatusUr: z.string().optional(),
});

/** PATCH /api/admin/curriculum/mappings — subject mapping fields. */
export const mappingUpdateSchema = z.object({
  id: z.string().min(1),
  objectivesUr: z.string().optional(),
  learningHours: z.number().int().min(1).max(2000).optional(),
  assessmentRequirementsUr: z.string().optional(),
});

/** PUT /api/admin/curriculum/authorities — source validation record. */
export const authorityUpdateSchema = z.object({
  id: z.string().min(1),
  authorityType: z.enum(AUTHORITY_TYPES).optional(),
  evidenceUr: z.string().optional(),
  sourcePublicationUr: z.string().optional(),
  sourceUrl: z.url("درست لنک").optional().or(z.literal("")),
  sourceAcademicYear: z.string().optional(),
  verificationStatus: z.enum(VERIFICATION_STATUSES).optional(),
});

/* ---------- Prompt 6 — CMS management extensions ---------- */

/** PUT /api/admin/curriculum/stages — reorder/renumber academic stages. */
export const stageUpdateSchema = z.object({
  id: z.string().min(1),
  titleUr: z.string().trim().min(2).optional(),
  descriptionUr: z.string().optional(),
  orderIndex: z.number().int().min(0).optional(),
});

/** POST /api/admin/curriculum/classes — a class inside an academic year. */
export const classCreateSchema = z.object({
  academicYearId: z.string().min(1),
  nameUr: z.string().trim().min(2, "نام کم از کم ۲ حروف"),
  sectionLabel: z.string().optional(),
  teacherId: z.string().optional(),
});

/** POST /api/admin/import — bulk metadata import (dry-run or commit). */
export const importSchema = z.object({
  mode: z.enum(["dry-run", "commit"]),
  kind: z.enum(["subjects", "authors", "books", "chapters"]),
  records: z.array(z.record(z.string(), z.unknown())).min(1).max(500),
});

/** GET /api/admin/stats — dashboard aggregates (no body needed). */
