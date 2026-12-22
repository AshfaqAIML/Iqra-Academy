import "server-only";
import { cacheLife } from "next/cache";
import { prisma } from "@/server/db";

/**
 * Public catalog queries (Prompt 4 §4 — all programme, subject, book and
 * lesson information comes from the backend; no hard-coded curriculum data
 * in frontend components). Every query filters deletedAt and exposes only
 * PUBLISHED lessons to public pages.
 *
 * All data functions are `"use cache"` (Next 16 Cache Components): they
 * prerender at build time and revalidate on the cacheLife profile — the
 * ONLY data access for public pages lives in this file.
 */

/**
 * Transient-connection retry for hosted-Postgres cold starts. A paused
 * Neon compute (or a congested pooler moment) fails the FIRST query of a
 * cold server with ETIMEDOUT and — because every function here is
 * "use cache" — the failure itself would otherwise be cached for hours
 * and 500-poison the route. Retrying a couple of times after a short
 * backoff turns those into a few hundred ms of latency instead.
 */
const isTransientConnectionError = (e: unknown): boolean => {
  const code = (e as { code?: string } | null)?.code;
  return code === "ETIMEDOUT" || code === "ECONNRESET" || code === "ECONNREFUSED" || code === "P1001" || code === "P1008";
};

export async function withDbRetry<T>(fn: () => Promise<T>, attempts = 3, waitMs = 800): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (e) {
      if (!isTransientConnectionError(e)) throw e;
      lastError = e;
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, waitMs * (i + 1)));
    }
  }
  throw lastError;
}

/** Programme URL slugs are derived from family+variant (routing, not data). */
const PROGRAMME_SLUGS: Record<string, string> = {
  "A|STANDARD": "three-year",
  "B|STANDARD": "five-year",
  "C|SEVEN_YEAR": "seven-year",
  "C|EIGHT_YEAR": "eight-year",
  "D|STANDARD": "fifteen-year",
};

export function programmeSlug(familyKey: string, variantKey: string): string {
  return PROGRAMME_SLUGS[`${familyKey}|${variantKey}`] ?? `${familyKey}-${variantKey}`.toLowerCase();
}

export function programmeFamilyOf(slug: string): { familyKey: string; variantKey: string } | null {
  const entry = Object.entries(PROGRAMME_SLUGS).find(([, s]) => s === slug);
  if (!entry) return null;
  const [familyKey, variantKey] = entry[0].split("|");
  return { familyKey, variantKey };
}

export async function listProgrammes() {
  "use cache";
  cacheLife("hours");
  return prisma.curriculumProgram.findMany({
    where: { deletedAt: null },
    include: {
      variant: true,
      _count: { select: { years: true, enrollments: true } },
    },
    orderBy: [{ familyKey: "asc" }, { variantKey: "asc" }],
  });
}

export async function getProgramme(slug: string) {
  "use cache";
  cacheLife("hours");
  const fam = programmeFamilyOf(slug);
  if (!fam) return null;
  const program = await prisma.curriculumProgram.findFirst({
    where: {
      familyKey: fam.familyKey,
      variantKey: fam.variantKey,
      deletedAt: null,
    },
    include: {
      variant: true,
      stages: { orderBy: { orderIndex: "asc" } },
      years: {
        include: {
          stage: true,
          mappings: {
            include: { subject: true },
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { yearNumber: "asc" },
      },
      _count: { select: { enrollments: true } },
    },
  });
  return program;
}

/** Minimal programme list for the client-side CourseSelector. */
export async function selectorProgrammes() {
  "use cache";
  cacheLife("hours");
  const programs = await prisma.curriculumProgram.findMany({
    where: { deletedAt: null },
    include: { years: { orderBy: { yearNumber: "asc" }, include: { stage: true } } },
    orderBy: [{ familyKey: "asc" }, { variantKey: "asc" }],
  });
  return programs.map((p) => ({
    slug: programmeSlug(p.familyKey, p.variantKey),
    titleUr: p.titleUr,
    titleEn: p.titleEn,
    years: p.years.map((y) => ({
      number: y.yearNumber,
      titleUr: y.titleUr,
      titleEn: y.titleEn,
      stageLabelUr: y.stage?.titleUr ?? null,
      stageLabelEn: y.stage?.titleEn ?? null,
    })),
  }));
}

export async function listSubjects() {
  "use cache";
  cacheLife("hours");
  return prisma.subject.findMany({
    where: { deletedAt: null },
    include: {
      _count: {
        select: {
          primaryBooks: { where: { deletedAt: null } },
          lessons: { where: { deletedAt: null, publicationStatus: "PUBLISHED" } },
        },
      },
    },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getSubject(slug: string) {
  "use cache";
  cacheLife("hours");
  return prisma.subject.findFirst({
    where: { slug, deletedAt: null },
    include: {
      primaryBooks: {
        where: { deletedAt: null },
        include: { author: true },
        orderBy: { titleUr: "asc" },
      },
      lessons: {
        where: { deletedAt: null, publicationStatus: "PUBLISHED" },
        include: { book: { select: { titleUr: true, titleEn: true, slug: true } } },
        orderBy: { orderIndex: "asc" },
      },
      programMappings: {
        include: {
          academicYear: {
            include: { program: { select: { familyKey: true, variantKey: true, titleUr: true, titleEn: true } } },
          },
        },
        take: 24,
        orderBy: { academicYear: { yearNumber: "asc" } },
      },
    },
  });
}

export async function listBooks() {
  "use cache";
  cacheLife("hours");
  return prisma.book.findMany({
    where: { deletedAt: null },
    include: {
      author: true,
      subject: { select: { nameUr: true, nameEn: true, slug: true, groupKey: true, sortOrder: true } },
      _count: { select: { chapters: { where: { deletedAt: null } } } },
    },
    orderBy: [{ subject: { sortOrder: "asc" } }, { titleUr: "asc" }],
  });
}

export async function getBook(slug: string) {
  "use cache";
  cacheLife("hours");
  return prisma.book.findFirst({
    where: { slug, deletedAt: null },
    include: {
      author: true,
      subject: true,
      chapters: {
        where: { deletedAt: null },
        include: {
          _count: { select: { lessons: { where: { publicationStatus: "PUBLISHED", deletedAt: null } } } },
        },
        orderBy: { orderIndex: "asc" },
      },
      lessons: {
        where: { publicationStatus: "PUBLISHED", deletedAt: null },
        orderBy: { orderIndex: "asc" },
      },
      videos: true,
    },
  });
}

export async function listPublishedLessons(take = 12) {
  "use cache";
  cacheLife("hours");
  return prisma.lesson.findMany({
    where: { publicationStatus: "PUBLISHED", deletedAt: null },
    include: {
      book: { include: { author: true } },
      subject: { select: { nameUr: true, nameEn: true, slug: true } },
    },
    orderBy: { updatedAt: "desc" },
    take,
  });
}

export async function getPublishedLesson(code: string) {
  "use cache";
  cacheLife("hours");
  return withDbRetry(() => prisma.lesson.findFirst({
    where: {
      AND: [{ OR: [{ uniqueLessonCode: code.toUpperCase() }, { uniqueLessonCode: code }] }],
      publicationStatus: "PUBLISHED",
      deletedAt: null,
    },
    include: {
      blocks: { orderBy: { orderIndex: "asc" } },
      book: {
        include: {
          author: true,
          chapters: { where: { deletedAt: null }, orderBy: { orderIndex: "asc" }, select: { orderIndex: true, titleUr: true } },
          editions: { orderBy: { createdAt: "asc" }, include: { publisher: true } },
        },
      },
      subject: true,
      chapter: true,
      references: true,
      videos: true,
    },
  }));
}

/**
 * Where a lesson's book sits in the curriculum (Prompt 7 §1 hierarchy):
 * every programme-year that prescribes it, honest about multiplicity.
 */
export async function lessonCurriculumContext(bookId: string) {
  "use cache";
  cacheLife("hours");
  const mappings = await prisma.programBookMapping.findMany({
    where: { bookId },
    select: {
      subjectMapping: {
        select: {
          academicYear: {
            select: {
              yearNumber: true,
              titleUr: true,
              titleEn: true,
              program: { select: { familyKey: true, variantKey: true, titleUr: true, titleEn: true } },
            },
          },
          subject: { select: { slug: true, nameUr: true, nameEn: true } },
        },
      },
    },
    orderBy: { orderIndex: "asc" },
    take: 12,
  });
  const seen = new Set<string>();
  const placements = [];
  for (const m of mappings) {
    const { academicYear, subject } = m.subjectMapping;
    const key = `${academicYear.program.familyKey}-${academicYear.program.variantKey}-${academicYear.yearNumber}-${subject.slug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    placements.push({
      programme: {
        slug: programmeSlug(academicYear.program.familyKey, academicYear.program.variantKey),
        titleUr: academicYear.program.titleUr,
        titleEn: academicYear.program.titleEn,
      },
      yearNumber: academicYear.yearNumber,
      yearTitleUr: academicYear.titleUr,
      yearTitleEn: academicYear.titleEn,
      subject: { slug: subject.slug, nameUr: subject.nameUr, nameEn: subject.nameEn },
    });
  }
  return placements;
}

export async function listTeachers() {
  "use cache";
  cacheLife("hours");
  return prisma.teacherProfile.findMany({
    where: { visibility: "PUBLIC" },
    include: {
      user: {
        include: {
          profile: { select: { displayName: true } },
          roles: { include: { role: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function listVideos(take = 50) {
  "use cache";
  cacheLife("hours");
  return prisma.videoResource.findMany({
    include: {
      subject: { select: { nameUr: true, slug: true } },
      lesson: { select: { titleUr: true, uniqueLessonCode: true } },
    },
    orderBy: { createdAt: "desc" },
    take,
  });
}

/** Sitemap URL list (SEO). */
export async function sitemapEntries() {
  "use cache";
  cacheLife("hours");
  const [programs, subjects, books, lessons] = await Promise.all([
    prisma.curriculumProgram.findMany({ where: { deletedAt: null }, select: { familyKey: true, variantKey: true, updatedAt: true } }),
    prisma.subject.findMany({ where: { deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.book.findMany({ where: { deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.lesson.findMany({ where: { deletedAt: null, publicationStatus: "PUBLISHED" }, select: { uniqueLessonCode: true, updatedAt: true } }),
  ]);
  return { programs, subjects, books, lessons };
}

/** Catalogue books of a set of subjects (used on programme/year pages). */
export async function booksForSubjects(subjectIds: readonly string[]) {
  "use cache";
  cacheLife("hours");
  return prisma.book.findMany({
    where: { deletedAt: null, subjectId: { in: [...subjectIds] } },
    include: { author: true, subject: true },
    orderBy: [{ subject: { sortOrder: "asc" } }, { titleUr: "asc" }],
  });
}

/** Published prev/next lessons around an order index within one book. */
export async function lessonNeighbours(bookId: string, orderIndex: number) {
  "use cache";
  cacheLife("hours");
  // gt/lt + take-1: orderIndex gaps (draft/unpublished rows) never break nav
  const [prev, next] = await Promise.all([
    prisma.lesson.findFirst({
      where: { bookId, orderIndex: { lt: orderIndex }, publicationStatus: "PUBLISHED", deletedAt: null },
      orderBy: { orderIndex: "desc" },
      select: { uniqueLessonCode: true, titleUr: true },
    }),
    prisma.lesson.findFirst({
      where: { bookId, orderIndex: { gt: orderIndex }, publicationStatus: "PUBLISHED", deletedAt: null },
      orderBy: { orderIndex: "asc" },
      select: { uniqueLessonCode: true, titleUr: true },
    }),
  ]);
  return { prev, next };
}

/** Static-route params (generateStaticParams) — all public detail pages. */
export async function staticParams() {
  "use cache";
  cacheLife("hours");
  const [programs, subjects, books, lessons] = await withDbRetry(() =>
    Promise.all([
      prisma.curriculumProgram.findMany({
        where: { deletedAt: null },
        select: { familyKey: true, variantKey: true, years: { select: { yearNumber: true } } },
      }),
      prisma.subject.findMany({ where: { deletedAt: null }, select: { slug: true } }),
      prisma.book.findMany({ where: { deletedAt: null }, select: { slug: true } }),
      prisma.lesson.findMany({
        where: { deletedAt: null, publicationStatus: "PUBLISHED" },
        select: { uniqueLessonCode: true },
      }),
    ]),
  );
  return {
    programmeSlugs: programs.map((p) => programmeSlug(p.familyKey, p.variantKey)),
    programmeYearParams: programs.flatMap((p) => {
      const slug = programmeSlug(p.familyKey, p.variantKey);
      return p.years.map((y) => ({ slug, year: String(y.yearNumber) }));
    }),
    subjectSlugs: subjects.map((s) => s.slug),
    bookSlugs: books.map((b) => b.slug),
    lessonCodes: lessons.map((l) => l.uniqueLessonCode),
  };
}

/** Programme-year detail: mappings with objectives, hours, prerequisites,
 *  prescribed books, revision/exam structure and completion criteria. */
export async function getYearDetail(slug: string, yearNumber: number) {
  "use cache";
  cacheLife("hours");
  const programme = await getProgramme(slug);
  if (!programme) return null;
  const year = programme.years.find((y) => y.yearNumber === yearNumber);
  if (!year) return null;

  const mappings = await prisma.programSubjectMapping.findMany({
    where: { academicYearId: year.id },
    include: {
      subject: true,
      prerequisites: {
        include: {
          prerequisiteMapping: {
            include: {
              subject: { select: { nameUr: true, nameEn: true, slug: true } },
              academicYear: { select: { yearNumber: true, titleUr: true, titleEn: true } },
            },
          },
        },
      },
      bookMappings: {
        // Prompt 11 — chapter coverage + verified edition provenance
        include: {
          book: {
            include: {
              author: { select: { nameUr: true } },
              editions: {
                include: { publisher: { select: { nameUr: true, nameEn: true } } },
                orderBy: { createdAt: "asc" },
              },
            },
          },
          chapters: {
            include: {
              bookChapter: {
                select: { orderIndex: true, titleAr: true, titleUr: true },
              },
            },
            orderBy: { orderIndex: "asc" },
          },
        },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  });

  return { programme, year, mappings };
}

/** Programme validation: active versions + authority source records. */
export async function getProgrammeValidation(slug: string) {
  "use cache";
  cacheLife("hours");
  const fam = programmeFamilyOf(slug);
  if (!fam) return null;
  const programme = await prisma.curriculumProgram.findFirst({
    where: { familyKey: fam.familyKey, variantKey: fam.variantKey, deletedAt: null },
    include: {
      versions: {
        include: {
          authority: { include: { institution: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  return programme ?? null;
}

/** Comparison rows for all programmes (Prompt 5 §Curriculum comparison,
 *  extended in Prompt 11 with chapter coverage + edition + reference stats). */
export async function listProgrammeComparison() {
  "use cache";
  cacheLife("hours");
  const programmes = await prisma.curriculumProgram.findMany({
    where: { deletedAt: null },
    include: {
      variant: true,
      years: {
        include: {
          mappings: {
            include: {
              subject: { select: { nameUr: true, nameEn: true, slug: true } },
              bookMappings: {
                include: {
                  book: { select: { slug: true, titleUr: true, titleEn: true } },
                  _count: { select: { chapters: true } },
                },
              },
            },
          },
        },
        orderBy: { yearNumber: "asc" },
      },
      versions: {
        include: { authority: { include: { institution: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: [{ familyKey: "asc" }, { variantKey: "asc" }],
  });
  return programmes.map((p) => {
    const allBooks = [
      ...new Map(
        p.years.flatMap((y) => y.mappings.flatMap((m) => m.bookMappings.map((b) => [b.book.slug, b.book.titleUr]))),
      ).entries(),
    ];
    const bookMappings = p.years.flatMap((y) => y.mappings.flatMap((m) => m.bookMappings));
    const referenceVersions = p.versions.filter(
      (v) => v.status !== "ACTIVE" && v.authority?.institution,
    );
    return {
      id: p.id,
      slug: programmeSlug(p.familyKey, p.variantKey),
      titleUr: p.titleUr,
      titleEn: p.titleEn,
      durationYears: p.durationYears,
      recognitionStatusUr: p.recognitionStatusUr,
      recognitionStatusEn: p.recognitionStatusEn,
      entryRequirementsUr: p.entryRequirementsUr,
      depthOfStudyUr: p.depthOfStudyUr,
      coveredScopeUr: p.coveredScopeUr,
      notCoveredUr: p.notCoveredUr,
      completionRequirementsUr: p.completionRequirementsUr,
      yearsCount: p.years.length,
      subjectCount: new Set(p.years.flatMap((y) => y.mappings.map((m) => m.subject.slug))).size,
      bookCount: allBooks.length,
      books: allBooks,
      subjects: [...new Set(p.years.flatMap((y) => y.mappings.map((m) => m.subject.nameUr)))],
      totalHours: p.years.reduce((n, y) => n + (y.totalLearningHours ?? 0), 0),
      dauraYears: p.years.filter((y) => (y.objectivesUr ?? "").includes("دورۂ حدیث")).map((y) => y.yearNumber),
      hasStages: p.years.some((y) => y.stageId) ? true : false,
      // Prompt 11 — mapping depth stats
      mappedChapterCount: bookMappings.reduce((n, b) => n + b._count.chapters, 0),
      booksWithChapterCoverage: bookMappings.filter((b) => b._count.chapters > 0).length,
      institutionalReferences: referenceVersions.map((v) => ({
        versionLabel: v.versionLabel,
        institutionUr: v.authority!.institution!.nameUr,
        institutionEn: v.authority!.institution!.nameEn,
        verificationStatus: v.authority!.verificationStatus,
      })),
    };
  });
}

/** Institution record by English name (admin validation panels). */
export async function institutionByName(nameEn: string) {
  "use cache";
  cacheLife("hours");
  return prisma.institution.findFirst({ where: { nameEn, deletedAt: null } });
}
