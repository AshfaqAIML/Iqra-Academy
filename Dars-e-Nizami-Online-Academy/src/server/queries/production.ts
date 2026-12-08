import "server-only";
import { prisma } from "@/server/db";
import {
  deriveChapterStatus,
  type ChapterProductionStatus,
} from "@/lib/constants/production";
import { SUBJECT_SECTION_TEMPLATES } from "@/lib/constants/content";

/**
 * Prompt 12 — production engine queries. These COMPUTE the Part 7
 * completeness report (required topics → covered topics → missing topics →
 * lessons produced → remaining) from the topic-coverage fields. Nothing here
 * is stored as a claim: a chapter is only COMPLETE while the underlying
 * published lessons actually cover every mapped topic.
 */

export interface ChapterReportRow {
  chapterId: string;
  orderIndex: number;
  titleUr: string;
  titleAr: string | null;
  requiredTopics: string[];
  coveredTopics: string[];
  missingTopics: string[];
  lessons: {
    id: string;
    code: string;
    titleUr: string;
    orderIndex: number;
    publicationStatus: string;
    academicReviewStatus: string;
    languageReviewStatus: string;
    sourceVerificationStatus: string;
    coveredTopics: string[];
  }[];
  lessonsTotal: number;
  lessonsPublished: number;
  lessonsUnderReview: number;
  status: ChapterProductionStatus;
}

export interface BookProductionReport {
  book: { id: string; slug: string; titleUr: string; titleAr: string | null };
  subject: { slug: string; nameUr: string; groupKey: string } | null;
  chapters: ChapterReportRow[];
  totals: {
    chapters: number;
    requiredTopics: number;
    coveredTopics: number;
    missingTopics: number;
    lessonsProduced: number;
    lessonsPublished: number;
    lessonsUnderReview: number;
    chaptersComplete: number;
    chaptersNotStarted: number;
  };
}

const asStringArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

/** Per-book production overview rows for the admin dashboard. */
export async function productionOverview() {
  const books = await prisma.book.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      slug: true,
      titleUr: true,
      titleAr: true,
      subject: { select: { slug: true, nameUr: true, groupKey: true } },
      chapters: {
        where: { deletedAt: null },
        select: {
          id: true,
          requiredTopicsUr: true,
          lessons: {
            where: { deletedAt: null },
            select: {
              id: true,
              publicationStatus: true,
              coveredTopicsUr: true,
            },
          },
        },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { titleUr: "asc" },
  });

  return books.map((b) => {
    let requiredTopics = 0;
    let coveredTopics = 0;
    let lessonsProduced = 0;
    let lessonsPublished = 0;
    let lessonsUnderReview = 0;
    let chaptersComplete = 0;
    let chaptersNotStarted = 0;
    for (const ch of b.chapters) {
      const req = asStringArray(ch.requiredTopicsUr);
      const covered = new Set<string>();
      let published = 0;
      let review = 0;
      for (const l of ch.lessons) {
        lessonsProduced += 1;
        if (l.publicationStatus === "PUBLISHED") published += 1;
        if (l.publicationStatus === "ACADEMIC_REVIEW" || l.publicationStatus === "LANGUAGE_REVIEW" || l.publicationStatus === "SUBMITTED_FOR_REVIEW") review += 1;
        if (l.publicationStatus === "PUBLISHED") {
          for (const t of asStringArray(l.coveredTopicsUr)) covered.add(t);
        }
      }
      lessonsPublished += published;
      lessonsUnderReview += review;
      requiredTopics += req.length;
      coveredTopics += req.filter((t) => covered.has(t)).length;
      const status = deriveChapterStatus({
        requiredTopics: req,
        coveredTopics: [...covered],
        lessonsTotal: ch.lessons.length,
        lessonsPublished: published,
        lessonsUnderReview: review,
      });
      if (status === "COMPLETE") chaptersComplete += 1;
      if (status === "NOT_STARTED") chaptersNotStarted += 1;
    }
    return {
      slug: b.slug,
      titleUr: b.titleUr,
      titleAr: b.titleAr,
      subject: b.subject,
      chapters: b.chapters.length,
      requiredTopics,
      coveredTopics,
      missingTopics: requiredTopics - coveredTopics,
      lessonsProduced,
      lessonsPublished,
      lessonsUnderReview,
      chaptersComplete,
      chaptersNotStarted,
    };
  });
}

/** The Part 7 completeness report for one book (chapter-level detail). */
export async function bookProductionReport(slug: string): Promise<BookProductionReport | null> {
  const book = await prisma.book.findFirst({
    where: { slug, deletedAt: null },
    select: {
      id: true,
      slug: true,
      titleUr: true,
      titleAr: true,
      subject: { select: { slug: true, nameUr: true, groupKey: true } },
    },
  });
  if (!book) return null;

  const chapters = await prisma.bookChapter.findMany({
    where: { bookId: book.id, deletedAt: null },
    select: {
      id: true,
      orderIndex: true,
      titleUr: true,
      titleAr: true,
      requiredTopicsUr: true,
      lessons: {
        where: { deletedAt: null },
        select: {
          id: true,
          uniqueLessonCode: true,
          titleUr: true,
          orderIndex: true,
          publicationStatus: true,
          academicReviewStatus: true,
          languageReviewStatus: true,
          sourceVerificationStatus: true,
          coveredTopicsUr: true,
        },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { orderIndex: "asc" },
  });

  const rows: ChapterReportRow[] = chapters.map((ch) => {
    const required = asStringArray(ch.requiredTopicsUr);
    const covered = new Set<string>();
    let published = 0;
    let review = 0;
    for (const l of ch.lessons) {
      if (l.publicationStatus === "PUBLISHED") {
        published += 1;
        for (const t of asStringArray(l.coveredTopicsUr)) covered.add(t);
      }
      if (
        l.publicationStatus === "SUBMITTED_FOR_REVIEW" ||
        l.publicationStatus === "ACADEMIC_REVIEW" ||
        l.publicationStatus === "LANGUAGE_REVIEW"
      ) {
        review += 1;
      }
    }
    const coveredList = required.filter((t) => covered.has(t));
    const missing = required.filter((t) => !covered.has(t));
    return {
      chapterId: ch.id,
      orderIndex: ch.orderIndex,
      titleUr: ch.titleUr,
      titleAr: ch.titleAr,
      requiredTopics: required,
      coveredTopics: coveredList,
      missingTopics: missing,
      lessons: ch.lessons.map((l) => ({
        id: l.id,
        code: l.uniqueLessonCode,
        titleUr: l.titleUr,
        orderIndex: l.orderIndex,
        publicationStatus: l.publicationStatus,
        academicReviewStatus: l.academicReviewStatus,
        languageReviewStatus: l.languageReviewStatus,
        sourceVerificationStatus: l.sourceVerificationStatus,
        coveredTopics: asStringArray(l.coveredTopicsUr),
      })),
      lessonsTotal: ch.lessons.length,
      lessonsPublished: published,
      lessonsUnderReview: review,
      status: deriveChapterStatus({
        requiredTopics: required,
        coveredTopics: coveredList,
        lessonsTotal: ch.lessons.length,
        lessonsPublished: published,
        lessonsUnderReview: review,
      }),
    };
  });

  const totals = rows.reduce(
    (acc, r) => ({
      chapters: acc.chapters + 1,
      requiredTopics: acc.requiredTopics + r.requiredTopics.length,
      coveredTopics: acc.coveredTopics + r.coveredTopics.length,
      missingTopics: acc.missingTopics + r.missingTopics.length,
      lessonsProduced: acc.lessonsProduced + r.lessonsTotal,
      lessonsPublished: acc.lessonsPublished + r.lessonsPublished,
      lessonsUnderReview: acc.lessonsUnderReview + r.lessonsUnderReview,
      chaptersComplete: acc.chaptersComplete + (r.status === "COMPLETE" ? 1 : 0),
      chaptersNotStarted: acc.chaptersNotStarted + (r.status === "NOT_STARTED" ? 1 : 0),
    }),
    {
      chapters: 0,
      requiredTopics: 0,
      coveredTopics: 0,
      missingTopics: 0,
      lessonsProduced: 0,
      lessonsPublished: 0,
      lessonsUnderReview: 0,
      chaptersComplete: 0,
      chaptersNotStarted: 0,
    },
  );

  return {
    book: { id: book.id, slug: book.slug, titleUr: book.titleUr, titleAr: book.titleAr },
    subject: book.subject,
    chapters: rows,
    totals,
  };
}

export interface LessonQualityReport {
  lessonId: string;
  code: string;
  titleUr: string;
  publicationStatus: string;
  academicReviewStatus: string;
  languageReviewStatus: string;
  sourceVerificationStatus: string;
  blockCount: number;
  sectionsPresent: string[];
  sectionsMissing: string[];
  exerciseCount: number;
  exerciseTypes: string[];
  missingExerciseTypes: string[];
  passesGate: boolean;
}

/**
 * Part 2/Part 4 quality gate: a lesson is production-complete only when its
 * blocks fill every required section for its subject template and its
 * exercise section mixes at least MIN_EXERCISE_TYPES_PER_LESSON categories.
 */
export async function lessonQualityReport(bookId: string): Promise<LessonQualityReport[]> {
  const lessons = await prisma.lesson.findMany({
    where: { bookId, deletedAt: null },
    select: {
      id: true,
      uniqueLessonCode: true,
      titleUr: true,
      publicationStatus: true,
      academicReviewStatus: true,
      languageReviewStatus: true,
      sourceVerificationStatus: true,
      learningObjectivesUr: true,
      prerequisitesUr: true,
      subject: { select: { groupKey: true } },
      blocks: { select: { sectionKey: true, type: true, data: true } },
    },
    orderBy: { orderIndex: "asc" },
  });

  const { LESSON_REQUIRED_SECTIONS, MIN_EXERCISES_PER_LESSON, MIN_EXERCISE_TYPES_PER_LESSON } =
    await import("@/lib/constants/production");

  return lessons.map((l) => {
    const sections = new Set(l.blocks.map((b) => b.sectionKey).filter((s): s is string => !!s));
    // OBJECTIVES / PREREQUISITES are lesson-row fields (rendered by the
    // reader into their sections) — they count as present when non-empty.
    if (Array.isArray(l.learningObjectivesUr) && l.learningObjectivesUr.length > 0) {
      sections.add("OBJECTIVES");
    }
    if (Array.isArray(l.prerequisitesUr) && l.prerequisitesUr.length > 0) {
      sections.add("PREREQUISITES");
    }
    const template = SUBJECT_SECTION_TEMPLATES[l.subject.groupKey] ?? [];
    const requiredSections = LESSON_REQUIRED_SECTIONS.filter(
      (s) => template.length === 0 || template.includes(s),
    );
    const sectionsMissing = requiredSections.filter(
      (s) => !sections.has(s) && !(s === "EXERCISES" && l.blocks.some((b) => b.type === "EXERCISE")),
    );
    const exercises = l.blocks.filter((b) => b.type === "EXERCISE");
    const exerciseTypes = [
      ...new Set(
        exercises
          .map((b) => ((b.data as Record<string, unknown>)?.exerciseType as string | undefined) ?? "UNLABELLED")
          .filter(Boolean),
      ),
    ];
    const missingExerciseTypes = exerciseTypes.filter((t) => t === "UNLABELLED");
    const passesGate =
      sectionsMissing.length === 0 &&
      exercises.length >= MIN_EXERCISES_PER_LESSON &&
      exerciseTypes.length >= MIN_EXERCISE_TYPES_PER_LESSON &&
      missingExerciseTypes.length === 0;
    return {
      lessonId: l.id,
      code: l.uniqueLessonCode,
      titleUr: l.titleUr,
      publicationStatus: l.publicationStatus,
      academicReviewStatus: l.academicReviewStatus,
      languageReviewStatus: l.languageReviewStatus,
      sourceVerificationStatus: l.sourceVerificationStatus,
      blockCount: l.blocks.length,
      sectionsPresent: [...sections].sort(),
      sectionsMissing,
      exerciseCount: exercises.length,
      exerciseTypes,
      missingExerciseTypes,
      passesGate,
    };
  });
}
