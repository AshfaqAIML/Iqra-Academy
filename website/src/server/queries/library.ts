/**
 * Prompt 10 — public library, author directory, glossary and video queries.
 *
 * Stable facet/directory data is `"use cache"` on a minutes profile (admin
 * edits appear soon); the filtered catalogue answers dynamic searchParams,
 * but its default (filterless) view is served through the cached wrapper
 * listLibraryBooksCached below so the library index page prerenders at build
 * time on deployments without a runtime database. The glossary search and
 * global search remain per-request.
 */
import { cacheLife } from "next/cache";
import { prisma } from "@/server/db";
import { normalizeUrduArabic } from "@/lib/arabic";
import { programmeSlug, programmeFamilyOf } from "@/server/queries/catalog";
import type { LibraryQuery, GlossaryQuery, VideoQuery } from "@/lib/validation/library";

/** ---------- catalogue facets (Prompt 10 §1 — organise by …) ---------- */

export async function libraryFacets() {
  "use cache";
  cacheLife("minutes");

  const [subjects, authors, periods, languages, programmes, publishers] = await Promise.all([
    prisma.subject.findMany({
      where: { deletedAt: null },
      select: {
        slug: true,
        nameUr: true,
        nameEn: true,
        _count: { select: { primaryBooks: { where: { deletedAt: null } } } },
      },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.author.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        slug: true,
        nameUr: true,
        nameEn: true,
        _count: { select: { books: { where: { deletedAt: null } } } },
      },
      orderBy: { nameUr: "asc" },
    }),
    prisma.book.groupBy({
      by: ["historicalPeriodUr"],
      where: { deletedAt: null, historicalPeriodUr: { not: null } },
      _count: { _all: true },
    }),
    prisma.book.groupBy({
      by: ["originalLanguage"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.curriculumProgram.findMany({
      where: { deletedAt: null },
      select: {
        familyKey: true,
        variantKey: true,
        titleUr: true,
        titleEn: true,
        durationYears: true,
      },
      orderBy: { titleUr: "asc" },
    }),
    prisma.publisher.findMany({
      select: { nameUr: true, nameEn: true, _count: { select: { editions: true } } },
      orderBy: { nameUr: "asc" },
    }),
  ]);

  return {
    subjects: subjects.map((s) => ({ slug: s.slug, nameUr: s.nameUr, nameEn: s.nameEn, books: s._count.primaryBooks })),
    authors: authors
      .filter((a) => a._count.books > 0)
      .map((a) => ({ id: a.id, slug: a.slug, nameUr: a.nameUr, nameEn: a.nameEn, books: a._count.books })),
    periods: periods
      .filter((p) => p.historicalPeriodUr)
      .map((p) => ({ labelUr: p.historicalPeriodUr!, books: p._count._all })),
    languages: languages.map((l) => ({ code: l.originalLanguage, books: l._count._all })),
    programmes: programmes.map((p) => ({
      slug: programmeSlug(p.familyKey, p.variantKey),
      titleUr: p.titleUr,
      titleEn: p.titleEn,
      durationYears: p.durationYears,
      variantKey: p.variantKey,
    })),
    publishers: publishers.map((p) => ({ nameUr: p.nameUr, nameEn: p.nameEn, editions: p._count.editions })),
  };
}

/** ---------- filtered catalogue ---------- */

export async function listLibraryBooks(query: LibraryQuery) {
  const where = {
    deletedAt: null as null,
    ...(query.subject ? { subject: { slug: query.subject } } : {}),
    ...(query.author ? { author: { slug: query.author } } : {}),
    ...(query.period ? { historicalPeriodUr: query.period } : {}),
    ...(query.language ? { originalLanguage: query.language } : {}),
    ...(query.publisher ? { editions: { some: { publisher: { nameUr: query.publisher } } } } : {}),
    ...(query.programme || query.year
      ? (() => {
          const family = query.programme ? programmeFamilyOf(query.programme) : null;
          return {
            programBookMappings: {
              some: {
                subjectMapping: {
                  academicYear: {
                    ...(family ? { program: { familyKey: family.familyKey, variantKey: family.variantKey } } : {}),
                    ...(query.year ? { yearNumber: query.year } : {}),
                  },
                },
              },
            },
          };
        })()
      : {}),
    ...(query.q
      ? {
          OR: [
            { titleAr: { contains: query.q } },
            { titleUr: { contains: query.q } },
            { titleEn: { contains: query.q } },
            { searchTextNormalized: { contains: normalizeUrduArabic(query.q) } },
          ],
        }
      : {}),
  };

  const [total, books] = await Promise.all([
    prisma.book.count({ where }),
    prisma.book.findMany({
      where,
      include: {
        author: { select: { slug: true, nameUr: true, nameEn: true } },
        subject: { select: { slug: true, nameUr: true, nameEn: true } },
        _count: {
          select: {
            editions: true,
            chapters: { where: { deletedAt: null } },
            lessons: { where: { publicationStatus: "PUBLISHED", deletedAt: null } },
          },
        },
      },
      orderBy: [{ titleUr: "asc" }],
      skip: (query.page - 1) * query.perPage,
      take: query.perPage,
    }),
  ]);

  return { total, books };
}

/**
 * Cached variant for the library index page's default (filterless) view.
 * Same reasoning as getBookDetailCached: the uncached per-request query made
 * the index page stream an empty shell on deployments without a runtime
 * database. Cached on the minutes profile the default view prerenders at
 * build time; filtered views (searchParams) still go through the per-request
 * listLibraryBooks above. Identical data.
 */
export async function listLibraryBooksCached(query: LibraryQuery) {
  "use cache";
  cacheLife("minutes");
  return listLibraryBooks(query);
}

/** ---------- book detail (Prompt 10 §1 checklist fields) ---------- */

export async function getBookDetail(slug: string) {
  return prisma.book.findFirst({
    where: { slug, deletedAt: null },
    include: {
      author: true,
      subject: true,
      bookSubjects: { include: { subject: { select: { slug: true, nameUr: true, nameEn: true } } } },
      programBookMappings: {
        include: {
          subjectMapping: {
            include: {
              academicYear: {
                include: {
                  program: {
                    select: { familyKey: true, variantKey: true, titleUr: true, titleEn: true },
                  },
                },
              },
              subject: { select: { slug: true, nameUr: true, nameEn: true } },
            },
          },
        },
        orderBy: { orderIndex: "asc" },
      },
      editions: {
        include: {
          publisher: { select: { nameUr: true, nameEn: true } },
          _count: { select: { passages: true } },
        },
        orderBy: { yearPublishedGregorian: "asc" },
      },
      chapters: {
        where: { deletedAt: null },
        include: { _count: { select: { lessons: { where: { publicationStatus: "PUBLISHED", deletedAt: null } } } } },
        orderBy: { orderIndex: "asc" },
      },
      lessons: {
        where: { publicationStatus: "PUBLISHED", deletedAt: null },
        select: { id: true, uniqueLessonCode: true, titleUr: true, orderIndex: true, chapterId: true },
        orderBy: { orderIndex: "asc" },
      },
      videos: {
        where: { publicationStatus: "PUBLISHED" },
        select: { id: true, titleUr: true, youtubeUrl: true, thumbnailUrl: true, language: true, externalUrl: true },
        orderBy: { position: "asc" },
      },
    },
  });
}

/**
 * Cached variant of getBookDetail for the public book page. With Cache
 * Components the uncached query forced the whole page to render per
 * request — on a deployment without a runtime database that streams an
 * empty shell (the course → year → book navigation ended in a blank
 * page). Cached on the minutes profile the page prerenders at build time
 * (same pattern as the chapters page); admin edits still appear within
 * minutes of a revalidation. Identical data to getBookDetail.
 */
export async function getBookDetailCached(slug: string) {
  "use cache";
  cacheLife("minutes");
  return getBookDetail(slug);
}

/** ---------- author directory (Prompt 10 §2 — never invent biography) ---------- */

export async function listAuthorDirectory() {
  "use cache";
  cacheLife("minutes");

  const authors = await prisma.author.findMany({
    where: { deletedAt: null },
    include: {
      _count: { select: { books: { where: { deletedAt: null } } } },
    },
    orderBy: [{ nameUr: "asc" }],
  });

  return authors
    .filter((a) => a._count.books > 0)
    .map((a) => ({
      id: a.id,
      slug: a.slug,
      nameAr: a.nameAr,
      nameUr: a.nameUr,
      nameEn: a.nameEn,
      birthYear: a.birthYear,
      deathYear: a.deathYear,
      deathYearHijri: a.deathYearHijri,
      verified: a.verifiedAt !== null,
      books: a._count.books,
    }));
}

export async function getAuthorDetail(slug: string) {
  "use cache";
  cacheLife("minutes");

  const author = await prisma.author.findFirst({
    where: { slug, deletedAt: null },
    include: {
      books: {
        where: { deletedAt: null },
        include: {
          subject: { select: { slug: true, nameUr: true, nameEn: true } },
          _count: {
            select: { lessons: { where: { publicationStatus: "PUBLISHED", deletedAt: null } } },
          },
        },
        orderBy: { titleUr: "asc" },
      },
      references: {
        select: { id: true, citationUr: true, verificationStatus: true },
        orderBy: { createdAt: "desc" },
        take: 12,
      },
    },
  });
  if (!author) return null;

  // related subjects = distinct subjects across the author's works
  const subjects = new Map<string, { slug: string; nameUr: string; nameEn?: string | null }>();
  for (const b of author.books) subjects.set(b.subject.slug, b.subject);

  return { ...author, relatedSubjects: [...subjects.values()], references: author.references };
}

/** ---------- glossary (Prompt 10 §4) ---------- */

export async function searchGlossary(query: GlossaryQuery) {
  const where = {
    ...(query.category ? { category: query.category } : {}),
    ...(query.subject ? { subject: { slug: query.subject } } : {}),
    ...(query.q
      ? {
          OR: [
            { termAr: { contains: query.q } },
            { urduMeaning: { contains: query.q } },
            { urduDefinition: { contains: query.q } },
            { englishEquivalent: { contains: query.q } },
            { searchTextNormalized: { contains: normalizeUrduArabic(query.q) } },
          ],
        }
      : {}),
  };

  const [total, terms] = await Promise.all([
    prisma.glossaryEntry.count({ where }),
    prisma.glossaryEntry.findMany({
      where,
      include: { subject: { select: { slug: true, nameUr: true, nameEn: true } } },
      orderBy: [{ termAr: "asc" }],
      skip: (query.page - 1) * query.perPage,
      take: query.perPage,
    }),
  ]);

  // resolve related terms (stored as ids; originals never modified)
  const relatedIds = [...new Set(terms.flatMap((t) => t.relatedTermIds))];
  const related = relatedIds.length
    ? await prisma.glossaryEntry.findMany({
        where: { id: { in: relatedIds } },
        select: { id: true, termAr: true, urduMeaning: true, category: true },
      })
    : [];
  const relatedById = new Map(related.map((r) => [r.id, r]));

  return {
    total,
    terms: terms.map((t) => ({
      ...t,
      relatedTerms: t.relatedTermIds
        .map((id) => relatedById.get(id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r)),
    })),
  };
}

/** Glossary category counts for the category bar (only categories that have terms). */
export async function glossaryCategoryCounts() {
  "use cache";
  cacheLife("minutes");
  const rows = await prisma.glossaryEntry.groupBy({ by: ["category"], _count: { _all: true } });
  return rows.map((r) => ({ category: r.category, count: r._count._all }));
}

/** ---------- video resources (Prompt 10 §3 — PUBLISHED only in public queries) ---------- */

export async function listPublishedVideos(query: VideoQuery) {
  return prisma.videoResource.findMany({
    where: {
      publicationStatus: "PUBLISHED",
      ...(query.subject ? { subject: { slug: query.subject } } : {}),
      ...(query.book ? { book: { slug: query.book } } : {}),
      ...(query.lesson ? { lesson: { uniqueLessonCode: query.lesson } } : {}),
      ...(query.playlist ? { playlistId: query.playlist } : {}),
    },
    include: {
      subject: { select: { slug: true, nameUr: true, nameEn: true } },
      book: { select: { slug: true, titleUr: true, titleEn: true } },
      lesson: { select: { uniqueLessonCode: true, titleUr: true } },
      playlist: { select: { id: true, titleUr: true } },
    },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
}

export async function listPlaylists() {
  "use cache";
  cacheLife("minutes");
  return prisma.videoPlaylist.findMany({
    include: {
      subject: { select: { slug: true, nameUr: true, nameEn: true } },
      _count: { select: { videos: { where: { publicationStatus: "PUBLISHED" } } } },
    },
    orderBy: { titleUr: "asc" },
  });
}

/** The lesson reader's video section — only published videos, ordered. */
export async function listLessonVideos(lessonCode: string) {
  return prisma.videoResource.findMany({
    where: { lesson: { uniqueLessonCode: lessonCode }, publicationStatus: "PUBLISHED" },
    select: { id: true, titleUr: true, youtubeUrl: true, externalUrl: true, channelName: true, language: true },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
}
