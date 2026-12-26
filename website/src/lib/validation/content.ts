import { z } from "zod";
import { SUBJECT_GROUPS } from "@/lib/constants/curriculum";
import {
  PUBLICATION_STATES,
  REVIEW_TYPES,
  REVIEW_OUTCOMES,
  REVIEW_COMMENT_TYPES,
  ORIGINAL_LANGUAGES,
  COPYRIGHT_STATUSES,
  BOOK_REFERENCE_TYPES,
  LESSON_SECTION_KEYS,
} from "@/lib/constants/content";

/** ---------- catalogue ---------- */

export const subjectCreateSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "slug صرف چھوٹے انگریزی حروف، اعداد اور - ہو سکتا ہے")
    .min(2)
    .max(60),
  nameUr: z.string().trim().min(2, "اردو نام کم از کم ۲ حروف"),
  nameAr: z.string().trim().min(2).optional(),
  nameEn: z.string().trim().min(2, "انگریزی نام کم از کم ۲ حروف"),
  groupKey: z.enum(SUBJECT_GROUPS),
  descriptionUr: z.string().trim().min(10, "تفصیل کم از کم ۱۰ حروف"),
  sortOrder: z.number().int().min(0).default(0),
});

export const authorCreateSchema = z.object({
  nameAr: z.string().trim().min(2),
  nameUr: z.string().trim().min(2),
  nameEn: z.string().trim().optional(),
  bioUr: z.string().optional(),
  // verified life dates only — optional by design (never invented)
  birthYear: z.number().int().min(1).max(1500).optional(),
  deathYear: z.number().int().min(1).max(1600).optional(),
  deathYearHijri: z.string().max(20).optional(),
});

export const bookCreateSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).min(2).max(80),
  titleAr: z.string().trim().min(2),
  titleUr: z.string().trim().min(2),
  titleEn: z.string().trim().optional(),
  authorId: z.string().min(1),
  subjectId: z.string().min(1),
  historicalPeriodUr: z.string().optional(),
  descriptionUr: z.string().trim().min(20, "تفصیل کم از کم ۲۰ حروف"),
  originalLanguage: z.enum(ORIGINAL_LANGUAGES).default("ARABIC"),
  copyrightStatus: z.enum(COPYRIGHT_STATUSES).default("PUBLIC_DOMAIN"),
  academicImportanceUr: z.string().optional(),
  verificationNoteUr: z.string().optional(),
});

export const editionCreateSchema = z.object({
  bookId: z.string().min(1),
  publisherId: z.string().optional(),
  editionLabel: z.string().trim().min(1),
  yearPublishedGregorian: z.number().int().min(1400).max(2100).optional(),
  yearPublishedHijri: z.string().max(20).optional(),
  volumeCount: z.number().int().min(1).max(40).default(1),
  editionNotesUr: z.string().optional(),
  sourceReferenceUr: z.string().optional(),
  licenseStatus: z.enum(COPYRIGHT_STATUSES).default("RESEARCHING"),
});

export const chapterCreateSchema = z.object({
  bookId: z.string().min(1),
  orderIndex: z.number().int().min(1),
  titleUr: z.string().trim().min(2),
  titleAr: z.string().trim().optional(),
  verifiedSourceEditionId: z.string().optional(),
});

export const bookReferenceCreateSchema = z.object({
  editionId: z.string().min(1),
  referenceType: z.enum(BOOK_REFERENCE_TYPES),
  sourceUrl: z.url().optional(),
  documentNotesUr: z.string().optional(),
});

/** ---------- lessons & typed blocks ---------- */

/**
 * Image sources may be remote HTTP(S) URLs or safe root-relative public assets.
 * The latter keeps locally hosted course diagrams portable across GitHub imports
 * and the Academy website without allowing protocol-relative or traversal paths.
 */
const lessonImageUrlSchema = z
  .string()
  .trim()
  .min(1, "درست تصویری لنک")
  .refine((value) => {
    if (value.startsWith("/")) {
      if (value.startsWith("//") || value.includes("\\\\") || /[?#\\s]/.test(value)) {
        return false;
      }
      const segments = value.slice(1).split("/");
      return segments.length > 0 && segments.every(
        (segment) =>
          segment.length > 0 &&
          segment !== "." &&
          segment !== ".." &&
          /^[A-Za-z0-9._-]+$/.test(segment),
      );
    }

    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }, "درست تصویری لنک");

/**
 * Typed block payloads — a discriminated union by block type. The Arabic
 * block and its Urdu translation are SEPARATE block types and are paired in
 * sequence (translation immediately follows its Arabic block).
 */
export const lessonBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("ARABIC_PASSAGE"),
    data: z.object({
      textAr: z.string().trim().min(1, "عربی متن خالی نہیں"),
      source: z.string().optional(),
      volume: z.string().optional(),
      page: z.string().optional(),
    }),
  }),
  z.object({
    type: z.literal("URDU_TRANSLATION"),
    data: z.object({
      textUr: z.string().trim().min(1, "اردو ترجمہ خالی نہیں"),
      /** orderIndex of the ARABIC_PASSAGE block this translates */
      arabicBlockOrder: z.number().int().min(1),
    }),
  }),
  z.object({
    type: z.literal("EXPLANATION_UR"),
    data: z.object({ title: z.string().optional(), text: z.string().trim().min(1) }),
  }),
  z.object({
    type: z.literal("EXAMPLE"),
    data: z.object({
      items: z.array(z.object({ ar: z.string().trim().min(1), ur: z.string().trim().min(1) })).min(1),
    }),
  }),
  z.object({
    type: z.literal("TABLE"),
    data: z.object({
      caption: z.string().optional(),
      headers: z.array(z.string().trim().min(1)).min(1),
      rows: z.array(z.array(z.string())).min(1),
      arabicColumn: z.number().int().min(0).optional(),
    }),
  }),
  z.object({
    type: z.literal("DEFINITION"),
    data: z.object({ termAr: z.string().optional(), termUr: z.string().trim().min(1), text: z.string().trim().min(1) }),
  }),
  z.object({
    type: z.literal("EXERCISE"),
    data: z.object({
      question: z.string().trim().min(1),
      answer: z.string().trim().min(1),
      /** Prompt 12 Part 4 — exercise category label (production engine). */
      exerciseType: z
        .enum([
          "BASIC_UNDERSTANDING",
          "SHORT_ANSWER",
          "DETAILED_QUESTION",
          "ARABIC_TRANSLATION",
          "TERMINOLOGY",
          "APPLICATION",
          "MULTIPLE_CHOICE",
          "ANSWER_KEY",
        ])
        .optional(),
      /** MULTIPLE_CHOICE options (1-based correct index in answerIndex). */
      options: z.array(z.string().trim().min(1)).max(6).optional(),
      answerIndex: z.number().int().min(1).max(6).optional(),
      /** ANSWER_KEY — explanatory note under the revealed answer. */
      explanationUr: z.string().trim().min(1).optional(),
    }),
  }),
  z.object({
    type: z.literal("SUMMARY"),
    data: z.object({ points: z.array(z.string().trim().min(1)).min(1) }),
  }),
  z.object({
    type: z.literal("CALLOUT"),
    data: z.object({
      variant: z.enum(["definition", "note", "warning", "tip"]).default("note"),
      title: z.string().trim().min(1),
      text: z.string().trim().min(1),
    }),
  }),
  z.object({
    type: z.literal("GLOSSARY"),
    data: z.object({
      items: z
        .array(z.object({ ar: z.string().trim().min(1), ur: z.string().trim().min(1), note: z.string().optional() }))
        .min(1),
    }),
  }),
  z.object({ type: z.literal("FOOTNOTE"), data: z.object({ text: z.string().trim().min(1) }) }),
  z.object({ type: z.literal("REFERENCE"), data: z.object({ citationUr: z.string().trim().min(1), sourceUrl: z.url().optional() }) }),
  z.object({ type: z.literal("EDITOR_NOTE"), data: z.object({ text: z.string().trim().min(1) }) }),
  z.object({ type: z.literal("VIDEO"), data: z.object({ videoId: z.string().trim().min(5) }) }),
  z.object({
    type: z.literal("IMAGE"),
    data: z.object({
      url: lessonImageUrlSchema,
      altUr: z.string().trim().min(3, "متبادل متن کم از کم ۳ حروف"),
      captionUr: z.string().optional(),
      licenseUr: z.string().optional(),
    }),
  }),
  z.object({
    type: z.literal("ATTACHMENT"),
    data: z.object({
      url: z.url("درست فائل لنک"),
      labelUr: z.string().trim().min(3),
      licenseStatus: z.enum(["PUBLIC_DOMAIN", "LICENSED", "RESEARCHING"]).default("RESEARCHING"),
    }),
  }),
  z.object({
    type: z.literal("MATH"),
    data: z.object({ notation: z.string().trim().min(1), noteUr: z.string().optional() }),
  }),
  z.object({
    // Hadith narrator chain (isnad) — Prompt 7 §4/§6: a Hadith lesson
    // supports narrators and source citations.
    type: z.literal("NARRATORS"),
    data: z.object({
      items: z
        .array(
          z.object({
            nameAr: z.string().trim().min(1),
            nameUr: z.string().trim().min(1),
            roleUr: z.string().optional(), // صحابی | تابعی | ...
          }),
        )
        .min(1),
      conclusionUr: z.string().optional(),
    }),
  }),
]);

/** A block plus its lesson-section assignment (Prompt 7 §4). */
export const lessonBlockWithSectionSchema = lessonBlockSchema.and(
  z.object({ sectionKey: z.enum(LESSON_SECTION_KEYS).optional() }),
);

export const lessonCreateSchema = z.object({
  uniqueLessonCode: z
    .string()
    .regex(/^[A-Z0-9-]+$/, "سبق کا کوڈ بڑے انگریزی حروف، اعداد اور - ہو"),
  bookId: z.string().min(1),
  chapterId: z.string().optional(),
  moduleId: z.string().optional(),
  subjectId: z.string().min(1),
  orderIndex: z.number().int().min(1),
  titleUr: z.string().trim().min(3, "عنوان کم از کم ۳ حروف"),
  estimatedDurationMinutes: z.number().int().min(1).max(600).default(15),
  learningObjectivesUr: z.array(z.string().trim().min(1)).max(20).optional(),
  blocks: z.array(lessonBlockSchema).max(500).default([]),
});

export const lessonUpdateSchema = lessonCreateSchema.partial().extend({
  blocks: z.array(lessonBlockWithSectionSchema).max(500).optional(),
  changeSummaryUr: z.string().optional(),
});

/** Publication workflow — target state must be a legal transition. */
export const publicationTransitionSchema = z
  .object({
    toStatus: z.enum(PUBLICATION_STATES),
    noteUr: z.string().optional(),
  })
  .refine((v) => v.toStatus !== "DRAFT", { message: "مسودے کی طرف الٹی منتقلی نہیں — نیا ورژن بناۓں" });

export const videoCreateSchema = z.object({
  youtubeUrl: z.url().refine(
    (u) => /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(u) || /^https:\/\/www\.youtube-nocookie\.com\//.test(u),
    "صرف YouTube کا لنک قبول ہے",
  ),
  titleUr: z.string().trim().min(3),
  channelName: z.string().optional(),
  languageUr: z.string().optional(),
  subjectId: z.string().optional(),
  bookId: z.string().optional(),
  chapterId: z.string().optional(),
  lessonId: z.string().optional(),
});

export const glossaryCreateSchema = z.object({
  subjectId: z.string().optional(),
  termAr: z.string().trim().min(1),
  urduMeaning: z.string().trim().min(1),
  urduDefinition: z.string().optional(),
  englishEquivalent: z.string().optional(),
  rootLetters: z.string().optional(),
  grammaticalCategory: z.string().optional(),
  exampleAr: z.string().optional(),
  sourceUr: z.string().optional(),
});

/** ---------- academic review ---------- */

export const reviewAssignmentCreateSchema = z.object({
  lessonId: z.string().min(1),
  reviewType: z.enum(REVIEW_TYPES),
  assigneeId: z.string().optional(),
  dueAt: z.coerce.date().optional(),
});

export const reviewOutcomeSchema = z.object({
  assignmentId: z.string().min(1),
  outcome: z.enum(REVIEW_OUTCOMES),
  arabicQuotationVerified: z.boolean().default(false),
  urduTranslationVerified: z.boolean().default(false),
  citationsVerified: z.boolean().default(false),
  copyrightVerified: z.boolean().default(false),
  commentUr: z.string().optional(),
  commentType: z.enum(REVIEW_COMMENT_TYPES).optional(),
  blockOrderIndex: z.number().int().min(1).optional(),
});
