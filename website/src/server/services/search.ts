/**
 * Prompt 10 §5 — global search engine.
 *
 * Searches nine resource types: subjects, books, authors, chapters, lessons,
 * Arabic passages, glossary, references and video resources. Urdu + Arabic
 * queries are normalised with normalizeUrduArabic (harakat/alef/yeh/teh-marbuta
 * folding) while the ORIGINAL stored text is never modified; normalised
 * columns (Book/Lesson/GlossaryEntry.searchTextNormalized) are matched in
 * SQL, the remaining Arabic-script fields are prefiltered in SQL and
 * confirmed in JS on the normalised form.
 *
 * Filters: content type, programme, academic year, subject, book. Results
 * are grouped by type and paginated per type (the search page renders one
 * section per type).
 */
import { prisma } from "@/server/db";
import { normalizeUrduArabic } from "@/lib/arabic";
import { programmeFamilyOf } from "@/server/queries/catalog";
import type { SearchQuery } from "@/lib/validation/library";

export interface SearchHit {
  type: string;
  id: string;
  titleUr: string;
  subtitleUr?: string | null;
  href: string;
  excerptUr?: string | null;
}

const PER_TYPE = 8;

export async function globalSearch(query: SearchQuery): Promise<{
  q: string;
  page: number;
  groups: { type: string; total: number; items: SearchHit[] }[];
  total: number;
}> {
  const { q, page } = query;
  const nq = normalizeUrduArabic(q);

  /** Normalisation-aware containment for Arabic/Urdu script fields. */
  const textMatch = (...fields: (string | null | undefined)[]) =>
    fields.some((f) => f != null && f.includes(q)) ||
    fields.some((f) => f != null && normalizeUrduArabic(f).includes(nq));

  const wants = (type: string) => !query.type || query.type === type;

  // Curriculum narrowing — when a programme/year/subject/book filter is set,
  // only resources connected to it are searched.
  const family = query.programme ? programmeFamilyOf(query.programme) : null;
  const programmeYear = {
    academicYear: {
      ...(family ? { program: { familyKey: family.familyKey, variantKey: family.variantKey } } : {}),
      ...(query.year ? { yearNumber: query.year } : {}),
    },
  };

  const groups: { type: string; total: number; items: SearchHit[] }[] = [];

  // ---------- subjects ----------
  if (wants("subject")) {
    const rows = await prisma.subject.findMany({
      where: {
        deletedAt: null,
        ...(query.programme || query.year
          ? { programMappings: { some: programmeYear } }
          : {}),
      },
      take: 400,
    });
    const hits = rows
      .filter((s) => textMatch(s.nameUr, s.nameAr, s.nameEn, s.descriptionUr))
      .map((s) => ({ type: "subject", id: s.id, titleUr: s.nameUr, subtitleUr: s.nameEn, href: `/subjects/${s.slug}` }));
    groups.push({ type: "subject", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  // ---------- books ----------
  if (wants("book")) {
    const rows = await prisma.book.findMany({
      where: {
        deletedAt: null,
        ...(query.subject ? { subject: { slug: query.subject } } : {}),
        ...(query.programme || query.year ? { programBookMappings: { some: { subjectMapping: programmeYear } } } : {}),
      },
      include: { author: { select: { nameUr: true } }, subject: { select: { nameUr: true } } },
      take: 800,
    });
    const hits = rows
      .filter((b) => textMatch(b.titleAr, b.titleUr, b.titleEn, b.searchTextNormalized, b.descriptionUr))
      .map((b) => ({ type: "book", id: b.id, titleUr: b.titleUr, subtitleUr: `${b.author.nameUr} — ${b.subject.nameUr}`, href: `/library/${b.slug}` }));
    groups.push({ type: "book", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  // ---------- authors ----------
  if (wants("author")) {
    const rows = await prisma.author.findMany({ where: { deletedAt: null }, take: 400 });
    const hits = rows
      .filter((a) => textMatch(a.nameAr, a.nameUr, a.nameEn, a.bioUr))
      .map((a) => ({ type: "author", id: a.id, titleUr: a.nameUr, subtitleUr: a.nameEn, href: `/authors/${a.slug}` }));
    groups.push({ type: "author", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  // ---------- chapters ----------
  if (wants("chapter")) {
    const rows = await prisma.bookChapter.findMany({
      where: {
        deletedAt: null,
        ...(query.book ? { book: { slug: query.book } } : {}),
        ...(query.subject ? { book: { subject: { slug: query.subject } } } : {}),
        ...(query.programme || query.year ? { book: { programBookMappings: { some: { subjectMapping: programmeYear } } } } : {}),
      },
      include: { book: { select: { slug: true, titleUr: true } } },
      take: 800,
    });
    const hits = rows
      .filter((c) => textMatch(c.titleAr, c.titleUr))
      .map((c) => ({ type: "chapter", id: c.id, titleUr: c.titleUr, subtitleUr: c.book.titleUr, href: `/library/${c.book.slug}` }));
    groups.push({ type: "chapter", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  // ---------- lessons (+ Urdu explanations via block content) ----------
  if (wants("lesson")) {
    const rows = await prisma.lesson.findMany({
      where: {
        deletedAt: null,
        publicationStatus: "PUBLISHED",
        ...(query.subject ? { subject: { slug: query.subject } } : {}),
        ...(query.book ? { book: { slug: query.book } } : {}),
        ...(query.programme || query.year ? { book: { programBookMappings: { some: { subjectMapping: programmeYear } } } } : {}),
      },
      include: { book: { select: { slug: true, titleUr: true } }, subject: { select: { nameUr: true } }, blocks: { select: { data: true } } },
      take: 400,
    });
    const hits = rows
      .filter((l) => textMatch(l.titleUr, l.searchTextNormalized, ...l.blocks.map((b) => blockText(b.data))))
      .map((l) => ({ type: "lesson", id: l.id, titleUr: l.titleUr, subtitleUr: `${l.book.titleUr} — ${l.subject.nameUr}`, href: `/read/${l.uniqueLessonCode}` }));
    groups.push({ type: "lesson", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  // ---------- Arabic passages (VERIFIED only — public display rule) ----------
  if (wants("passage")) {
    const rows = await prisma.arabicPassage.findMany({
      where: {
        verificationStatus: "VERIFIED",
        lesson: {
          publicationStatus: "PUBLISHED",
          deletedAt: null,
          ...(query.subject ? { subject: { slug: query.subject } } : {}),
        },
        ...(query.book ? { OR: [{ lesson: { book: { slug: query.book } } }, { edition: { book: { slug: query.book } } }] } : {}),
      },
      include: { lesson: { select: { uniqueLessonCode: true, titleUr: true } } },
      take: 600,
      orderBy: { createdAt: "asc" },
    });
    const hits = rows
      .filter((p) => textMatch(p.textAr))
      .map((p) => ({ type: "passage", id: p.id, titleUr: p.lesson?.titleUr ?? "—", subtitleUr: null, href: `/read/${p.lesson?.uniqueLessonCode ?? ""}`, excerptUr: p.textAr.slice(0, 140) }));
    groups.push({ type: "passage", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  // ---------- glossary ----------
  if (wants("glossary")) {
    const rows = await prisma.glossaryEntry.findMany({
      where: {
        ...(query.subject ? { subject: { slug: query.subject } } : {}),
        OR: [
          { termAr: { contains: q } },
          { urduMeaning: { contains: q } },
          { urduDefinition: { contains: q } },
          { englishEquivalent: { contains: q } },
          { rootLetters: { contains: q } },
          { searchTextNormalized: { contains: nq } },
        ],
      },
      include: { subject: { select: { nameUr: true } } },
      take: 200,
    });
    const hits = rows
      .filter((g) => textMatch(g.termAr, g.urduMeaning, g.urduDefinition, g.englishEquivalent, g.rootLetters, g.searchTextNormalized))
      .map((g) => ({
        type: "glossary",
        id: g.id,
        titleUr: `${g.termAr} — ${g.urduMeaning}`,
        subtitleUr: g.subject?.nameUr ?? null,
        href: `/glossary?q=${encodeURIComponent(g.termAr)}`,
      }));
    groups.push({ type: "glossary", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  // ---------- references (VERIFIED only) ----------
  if (wants("reference")) {
    const rows = await prisma.scholarlyReference.findMany({
      where: {
        verificationStatus: "VERIFIED",
        lesson: { publicationStatus: "PUBLISHED", deletedAt: null },
        ...(query.subject ? { lesson: { publicationStatus: "PUBLISHED", deletedAt: null, subject: { slug: query.subject } } } : {}),
        ...(query.book ? { OR: [{ book: { slug: query.book } }, { lesson: { book: { slug: query.book } } }] } : {}),
      },
      include: { lesson: { select: { uniqueLessonCode: true, titleUr: true } } },
      take: 400,
    });
    const hits = rows
      .filter((r) => textMatch(r.citationUr, r.sourceUrl))
      .map((r) => ({ type: "reference", id: r.id, titleUr: r.citationUr.slice(0, 120), subtitleUr: r.lesson?.titleUr ?? null, href: `/read/${r.lesson?.uniqueLessonCode ?? ""}` }));
    groups.push({ type: "reference", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  // ---------- videos (PUBLISHED only) ----------
  if (wants("video")) {
    const rows = await prisma.videoResource.findMany({
      where: {
        publicationStatus: "PUBLISHED",
        ...(query.subject ? { subject: { slug: query.subject } } : {}),
        ...(query.book ? { book: { slug: query.book } } : {}),
      },
      include: { lesson: { select: { uniqueLessonCode: true } }, subject: { select: { nameUr: true } } },
      take: 200,
    });
    const hits = rows
      .filter((v) => textMatch(v.titleUr, v.titleEn, v.channelName, v.descriptionUr))
      .map((v) => ({
        type: "video",
        id: v.id,
        titleUr: v.titleUr,
        subtitleUr: v.subject?.nameUr ?? v.channelName ?? null,
        href: v.lesson ? `/read/${v.lesson.uniqueLessonCode}` : "/resources",
      }));
    groups.push({ type: "video", total: hits.length, items: hits.slice((page - 1) * PER_TYPE, page * PER_TYPE) });
  }

  return { q, page, groups, total: groups.reduce((t, g) => t + g.total, 0) };
}

/** Flatten a lesson block's content JSON into searchable text (Urdu explanations). */
function blockText(content: unknown): string {
  if (content == null || typeof content !== "object") return "";
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v != null && typeof v === "object") Object.values(v as Record<string, unknown>).forEach(walk);
  };
  walk(content);
  return out.join(" ");
}
