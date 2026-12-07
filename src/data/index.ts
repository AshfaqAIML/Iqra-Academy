import { PROGRAMMES, programmeBySlug } from "./programmes";
import { SUBJECTS, subjectBySlug } from "./subjects";
import { BOOKS, bookBySlug } from "./books";
import { LESSONS, lessonBySlug } from "./lessons";
import { CHAPTERS, chaptersOfBook } from "./chapters";
import { EXAMS, examBySlug, examsOfLesson } from "./exam";
import type { SearchDoc } from "@/lib/types";

export { PROGRAMMES, programmeBySlug, SUBJECTS, subjectBySlug, BOOKS, bookBySlug, LESSONS, lessonBySlug, CHAPTERS, chaptersOfBook, EXAMS, examBySlug, examsOfLesson };

/**
 * Search-time normalisation only — stored text is never altered. Strips
 * Arabic diacritics and unifies alef/yaa/taa-marbuta variants so an Urdu
 * query can match Arabic titles (production adds PostgreSQL FTS).
 */
export function normalizeUrduArabic(input: string): string {
  return input
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ي/g, "ی")
    .replace(/ى/g, "ی")
    .replace(/ة/g, "ہ")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}

function lessonSearchText(): { slug: string; text: string }[] {
  return LESSONS.map((l) => {
    const parts: string[] = [l.titleUr];
    for (const b of l.blocks) {
      if (b.kind === "arabic" || b.kind === "translation" || b.kind === "explanation") {
        parts.push(b.text);
      }
      if (b.kind === "vocabulary") parts.push(b.items.map((i) => `${i.ar} ${i.ur}`).join(" "));
    }
    return { slug: l.slug, text: parts.join(" ") };
  });
}

function buildIndex(): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const p of PROGRAMMES) {
    docs.push({
      type: "programme",
      titleUr: p.nameUr,
      titleAlt: p.nameEn,
      href: `/programmes/${p.slug}`,
      excerptUr: p.descriptionUr,
    });
  }
  for (const s of SUBJECTS) {
    docs.push({
      type: "subject",
      titleUr: s.nameUr,
      titleAlt: s.nameEn,
      href: `/subjects/${s.slug}`,
      excerptUr: s.descriptionUr,
    });
  }
  for (const b of BOOKS) {
    docs.push({
      type: "book",
      titleUr: b.titleUr,
      titleAlt: b.titleAr,
      href: `/library/${b.slug}`,
      excerptUr: `${b.authorUr} — ${b.descriptionUr}`,
    });
  }
  for (const l of lessonSearchText()) {
    const lesson = lessonBySlug(l.slug)!;
    docs.push({
      type: "lesson",
      titleUr: lesson.titleUr,
      href: `/read/${l.slug}`,
      excerptUr: l.text.slice(0, 140),
    });
  }
  return docs;
}

const SEARCH_INDEX = buildIndex();

export function searchDocs(query: string): SearchDoc[] {
  const q = normalizeUrduArabic(query);
  if (!q) return [];
  return SEARCH_INDEX.filter((doc) => {
    const haystack = normalizeUrduArabic(
      `${doc.titleUr} ${doc.titleAlt ?? ""} ${doc.excerptUr} ${doc.type}`,
    );
    return haystack.includes(q);
  });
}

export const TYPE_LABELS: Record<SearchDoc["type"], string> = {
  programme: "نصابی پروگرام",
  subject: "علم",
  book: "کتاب",
  lesson: "سبق",
};
