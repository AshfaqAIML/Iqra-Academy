import { z } from "zod";
import {
  GLOSSARY_CATEGORIES,
  VIDEO_LANGUAGES,
  COPYRIGHT_STATUSES,
  VIDEO_PUBLICATION_STATUSES,
} from "@/lib/constants/library";

/** ---------- public catalogue / search ---------- */

export const libraryQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  subject: z.string().trim().max(80).optional(), // subject slug
  author: z.string().trim().max(120).optional(), // author slug
  period: z.string().trim().max(80).optional(), // historical period (Urdu label)
  language: z.enum(["ARABIC", "PERSIAN", "URDU"]).optional(),
  programme: z.string().trim().max(80).optional(), // curriculum programme slug
  year: z.coerce.number().int().min(1).max(15).optional(), // academic year number
  publisher: z.string().trim().max(80).optional(), // publisher slug
  page: z.coerce.number().int().min(1).max(200).default(1),
  perPage: z.coerce.number().int().min(6).max(48).default(12),
});
export type LibraryQuery = z.infer<typeof libraryQuerySchema>;

export const glossaryQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.enum(GLOSSARY_CATEGORIES).optional(),
  subject: z.string().trim().max(80).optional(), // subject slug
  page: z.coerce.number().int().min(1).max(200).default(1),
  perPage: z.coerce.number().int().min(6).max(60).default(20),
});
export type GlossaryQuery = z.infer<typeof glossaryQuerySchema>;

export const videoQuerySchema = z.object({
  subject: z.string().trim().max(80).optional(),
  book: z.string().trim().max(120).optional(), // book slug
  lesson: z.string().trim().max(120).optional(), // lesson code
  playlist: z.string().trim().max(120).optional(), // playlist id
});
export type VideoQuery = z.infer<typeof videoQuerySchema>;

export const SEARCH_TYPES = [
  "subject",
  "book",
  "author",
  "chapter",
  "lesson",
  "passage",
  "glossary",
  "reference",
  "video",
] as const;

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(120),
  type: z.enum(SEARCH_TYPES).optional(),
  programme: z.string().trim().max(80).optional(), // programme slug filter
  year: z.coerce.number().int().min(1).max(15).optional(),
  subject: z.string().trim().max(80).optional(), // subject slug filter
  book: z.string().trim().max(120).optional(), // book slug filter
  page: z.coerce.number().int().min(1).max(20).default(1),
});
export type SearchQuery = z.infer<typeof searchQuerySchema>;

/** ---------- admin writes (glossary.manage / video.create) ---------- */

export const glossaryWriteSchema = z.object({
  id: z.string().min(1).optional(), // present on update
  termAr: z.string().trim().min(1).max(160),
  urduMeaning: z.string().trim().min(1).max(300),
  urduDefinition: z.string().trim().max(1200).optional().nullable(),
  englishEquivalent: z.string().trim().max(200).optional().nullable(),
  rootLetters: z.string().trim().max(40).optional().nullable(),
  grammaticalCategory: z.string().trim().max(80).optional().nullable(),
  exampleAr: z.string().trim().max(600).optional().nullable(),
  exampleUr: z.string().trim().max(600).optional().nullable(),
  sourceUr: z.string().trim().max(300).optional().nullable(),
  category: z.enum(GLOSSARY_CATEGORIES),
  subjectId: z.string().min(1).optional().nullable(),
  relatedTermIds: z.array(z.string().min(1)).max(12).default([]),
});

export const videoWriteSchema = z.object({
  id: z.string().min(1).optional(), // present on update/delete
  youtubeUrl: z
    .string()
    .trim()
    .url()
    .max(300)
    .refine((u) => /^https:\/\/(www\.|m\.)?youtube\.com\/(watch\?v=|embed\/|shorts\/|live\/)/i.test(u) || /^https:\/\/youtu\.be\//i.test(u), {
      message: "ONLY_YOUTUBE_URLS_ALLOWED", // never scrape/reproduce other sites' content (§3)
    }),
  titleUr: z.string().trim().min(1).max(200),
  titleEn: z.string().trim().max(200).optional().nullable(),
  channelName: z.string().trim().max(160).optional().nullable(),
  thumbnailUrl: z.string().trim().url().max(400).optional().nullable().or(z.literal("")),
  language: z.enum(VIDEO_LANGUAGES).default("UR"),
  descriptionUr: z.string().trim().max(1500).optional().nullable(),
  subjectId: z.string().min(1).optional().nullable(),
  bookId: z.string().min(1).optional().nullable(),
  chapterId: z.string().min(1).optional().nullable(),
  lessonId: z.string().min(1).optional().nullable(),
  playlistId: z.string().min(1).optional().nullable(),
  position: z.coerce.number().int().min(0).max(999).default(0),
  externalUrl: z.string().trim().url().max(400).optional().nullable().or(z.literal("")),
  copyrightStatus: z.enum(COPYRIGHT_STATUSES).default("RESEARCHING"),
  publicationStatus: z.enum(VIDEO_PUBLICATION_STATUSES).default("DRAFT"),
});

export const playlistWriteSchema = z.object({
  id: z.string().min(1).optional(),
  titleUr: z.string().trim().min(1).max(200),
  titleEn: z.string().trim().max(200).optional().nullable(),
  descriptionUr: z.string().trim().max(1000).optional().nullable(),
  subjectId: z.string().min(1).optional().nullable(),
});
