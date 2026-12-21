/**
 * Release 3 — Al-Kafiya database production verifier.
 *
 * Run from website/ after:
 *   npx tsx prisma/produce-release3-lessons.ts
 *
 * This script verifies the persisted PostgreSQL state; it does not create,
 * update, approve, or publish records. It deliberately requires DATABASE_URL
 * rather than silently selecting a default database.
 *
 * Automated workflow records are NOT qualified scholarly review. Citation
 * verification and independent scholar review remain separate human gates.
 */
import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("FAIL: DATABASE_URL is required; refusing to guess the target database.");
  process.exit(2);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const CHAPTER_LESSON_COUNTS = [4, 4, 5, 3, 5, 5, 4, 4, 6, 7, 8, 6];
const MODULE_BY_CHAPTER = {
  1: 1, 2: 2, 3: 2, 4: 2, 5: 3, 6: 3,
  7: 3, 8: 4, 9: 4, 10: 5, 11: 6, 12: 6,
};
const APPROVAL_CHAIN = [
  ["DRAFT", "SUBMITTED_FOR_REVIEW"],
  ["SUBMITTED_FOR_REVIEW", "ACADEMIC_REVIEW"],
  ["ACADEMIC_REVIEW", "LANGUAGE_REVIEW"],
  ["LANGUAGE_REVIEW", "APPROVED"],
  ["APPROVED", "PUBLISHED"],
];
const CURRICULUM_VERSION_LABEL = "ریلیز-۳: الکافیہ تفصیلی نصاب";

const errors = [];
const warnings = [];
let checkedLessonCount = 0;
let checkedArabicPassageCount = 0;
let checkedMatnQuotationCount = 0;
let pendingSourceVerificationCount = 0;
let pendingCitationReviewCount = 0;

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function isArray(value) {
  return Array.isArray(value);
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function codeFor(chapter, localLesson) {
  return "NAHW-KF-CH" + String(chapter).padStart(2, "0") +
    "-L" + String(localLesson).padStart(2, "0");
}

function hasTransition(approvals, fromStatus, toStatus) {
  return approvals.some(
    (row) => row.fromStatus === fromStatus && row.toStatus === toStatus,
  );
}

function verifyBlockIntegrity(lesson, corpus) {
  const blocks = [...lesson.blocks].sort((a, b) => a.orderIndex - b.orderIndex);
  const byOrder = new Map(blocks.map((block) => [block.orderIndex, block]));

  if (blocks.length === 0) {
    fail(lesson.uniqueLessonCode + ": no lesson blocks found.");
    return;
  }

  blocks.forEach((block, index) => {
    const expectedOrder = index + 1;
    if (block.orderIndex !== expectedOrder) {
      fail(lesson.uniqueLessonCode + ": block order is not contiguous at " + expectedOrder + ".");
    }
    if (block.dir !== "rtl") {
      fail(lesson.uniqueLessonCode + ": block " + block.orderIndex + " is not RTL.");
    }
    if (block.lang !== "ar" && block.lang !== "ur") {
      fail(lesson.uniqueLessonCode + ": block " + block.orderIndex + " has unexpected language " + block.lang + ".");
    }
    if (block.type === "ARABIC_PASSAGE" && block.lang !== "ar") {
      fail(lesson.uniqueLessonCode + ": Arabic passage block " + block.orderIndex + " is not tagged ar.");
    }
    if (block.type !== "ARABIC_PASSAGE" && block.lang !== "ur") {
      fail(lesson.uniqueLessonCode + ": non-Arabic block " + block.orderIndex + " is not tagged ur.");
    }
  });

  const arabicBlocks = blocks.filter((block) => block.type === "ARABIC_PASSAGE");
  const translationBlocks = blocks.filter((block) => block.type === "URDU_TRANSLATION");

  for (const block of arabicBlocks) {
    checkedArabicPassageCount += 1;
    const data = asObject(block.data);
    const passage = block.arabicPassage;

    if (!passage) {
      fail(lesson.uniqueLessonCode + ": Arabic block " + block.orderIndex + " has no ArabicPassage row.");
      continue;
    }
    if (passage.textAr !== data.textAr) {
      fail(lesson.uniqueLessonCode + ": Arabic block " + block.orderIndex + " text differs from its ArabicPassage row.");
    }
    if (!passage.translation || !passage.translation.textUr) {
      fail(lesson.uniqueLessonCode + ": Arabic passage " + block.orderIndex + " has no UrduTranslation row.");
    }

    const paired = translationBlocks.filter(
      (candidate) => candidate.arabicPassageId === block.arabicPassageId,
    );
    if (paired.length !== 1) {
      fail(lesson.uniqueLessonCode + ": Arabic block " + block.orderIndex + " has " + paired.length + " paired Urdu blocks; expected exactly one.");
    } else {
      const translationData = asObject(paired[0].data);
      if (Number(translationData.arabicBlockOrder) !== block.orderIndex) {
        fail(lesson.uniqueLessonCode + ": Urdu translation block " + paired[0].orderIndex + " points to the wrong Arabic block order.");
      }
      if (passage.translation && translationData.textUr !== passage.translation.textUr) {
        fail(lesson.uniqueLessonCode + ": Urdu block " + paired[0].orderIndex + " differs from its UrduTranslation row.");
      }
    }

    const source = typeof data.source === "string" ? data.source : "";
    const isMatnQuotation =
      source.includes("متن") &&
      (source.includes("کافیہ") || source.includes("الکافیہ") || source.includes("الكافية"));

    if (isMatnQuotation) {
      checkedMatnQuotationCount += 1;
      if (typeof data.textAr !== "string" || !data.textAr.trim() || !corpus.includes(data.textAr)) {
        fail(lesson.uniqueLessonCode + ": matn-labelled Arabic passage " + block.orderIndex + " is not an exact substring of the canonical corpus.");
      }
    }
  }

  for (const block of translationBlocks) {
    const data = asObject(block.data);
    const targetOrder = Number(data.arabicBlockOrder);
    const target = byOrder.get(targetOrder);
    if (!target || target.type !== "ARABIC_PASSAGE") {
      fail(lesson.uniqueLessonCode + ": Urdu translation block " + block.orderIndex + " points to no Arabic passage block.");
      continue;
    }
    if (!block.arabicPassageId || block.arabicPassageId !== target.arabicPassageId) {
      fail(lesson.uniqueLessonCode + ": Urdu translation block " + block.orderIndex + " is not linked to its declared Arabic passage.");
    }
  }
}

function verifyLessonWorkflow(lesson) {
  if (lesson.publicationStatus !== "PUBLISHED") {
    fail(lesson.uniqueLessonCode + ": publicationStatus is " + lesson.publicationStatus + ", not PUBLISHED.");
  }
  if (lesson.academicReviewStatus !== "APPROVED") {
    fail(lesson.uniqueLessonCode + ": academicReviewStatus is not APPROVED.");
  }
  if (lesson.languageReviewStatus !== "APPROVED") {
    fail(lesson.uniqueLessonCode + ": languageReviewStatus is not APPROVED.");
  }

  if (lesson.versions.length < 1) {
    fail(lesson.uniqueLessonCode + ": no LessonVersion snapshot exists.");
  }

  for (const type of ["ACADEMIC", "LANGUAGE_UR"]) {
    const assignment = lesson.assignments.some(
      (row) => row.reviewType === type && row.status === "COMPLETED",
    );
    if (!assignment) {
      fail(lesson.uniqueLessonCode + ": missing completed " + type + " ReviewAssignment.");
    }

    const review = lesson.reviews.some(
      (row) => row.type === type && row.outcome === "APPROVED",
    );
    if (!review) {
      fail(lesson.uniqueLessonCode + ": missing approved " + type + " ContentReview.");
    }
  }

  for (const [fromStatus, toStatus] of APPROVAL_CHAIN) {
    if (!hasTransition(lesson.approvals, fromStatus, toStatus)) {
      fail(lesson.uniqueLessonCode + ": missing approval transition " + fromStatus + " → " + toStatus + ".");
    }
  }

  if (!lesson.reviews.some((review) =>
    review.comments.some((comment) => comment.commentType === "CITATION_CHECK"),
  )) {
    fail(lesson.uniqueLessonCode + ": no CITATION_CHECK review comment records the source-verification state.");
  }

  if (lesson.sourceVerificationStatus !== "VERIFIED") {
    pendingSourceVerificationCount += 1;
  }
  if (!lesson.reviews.some((review) => review.citationsVerified === true)) {
    pendingCitationReviewCount += 1;
  }
}

async function main() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const corpusPath = path.resolve(
    here,
    "../../progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt",
  );
  const corpus = await readFile(corpusPath, "utf8");

  const book = await prisma.book.findUnique({
    where: { slug: "al-kafiya" },
    include: {
      chapters: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            include: {
              module: { select: { orderIndex: true } },
              chapter: { select: { orderIndex: true } },
              blocks: {
                orderBy: { orderIndex: "asc" },
                include: {
                  arabicPassage: {
                    include: { translation: true },
                  },
                },
              },
              versions: { select: { versionNumber: true } },
              assignments: { select: { reviewType: true, status: true } },
              reviews: {
                select: {
                  type: true,
                  outcome: true,
                  citationsVerified: true,
                  comments: { select: { commentType: true } },
                },
              },
              approvals: { select: { fromStatus: true, toStatus: true } },
            },
          },
        },
      },
    },
  });

  if (!book) {
    fail("Book slug al-kafiya was not found. Run populate-release3-syllabus first.");
  } else {
    if (book.chapters.length !== 12) {
      fail("Expected exactly 12 al-Kafiya chapters; found " + book.chapters.length + ".");
    }

    const allLessons = book.chapters.flatMap((chapter) => chapter.lessons);
    checkedLessonCount = allLessons.length;

    if (allLessons.length !== 61) {
      fail("Expected exactly 61 al-Kafiya lessons; found " + allLessons.length + ".");
    }

    const expectedCodes = new Set();
    const expectedOrder = new Map();
    let nextOrder = 1;

    CHAPTER_LESSON_COUNTS.forEach((count, chapterIndex) => {
      const chapter = chapterIndex + 1;
      for (let localLesson = 1; localLesson <= count; localLesson += 1) {
        const code = codeFor(chapter, localLesson);
        expectedCodes.add(code);
        expectedOrder.set(code, {
          chapter,
          orderIndex: nextOrder,
          moduleOrder: MODULE_BY_CHAPTER[chapter],
        });
        nextOrder += 1;
      }
    });

    const foundCodes = new Set(allLessons.map((lesson) => lesson.uniqueLessonCode));
    for (const code of expectedCodes) {
      if (!foundCodes.has(code)) fail("Missing planned lesson " + code + ".");
    }
    for (const code of foundCodes) {
      if (!expectedCodes.has(code)) fail("Unexpected al-Kafiya lesson code " + code + ".");
    }

    book.chapters.forEach((chapter, chapterIndex) => {
      const expectedChapter = chapterIndex + 1;
      const expectedCount = CHAPTER_LESSON_COUNTS[chapterIndex];

      if (chapter.orderIndex !== expectedChapter) {
        fail("Chapter order gap: expected chapter " + expectedChapter + ", found " + chapter.orderIndex + ".");
      }
      if (chapter.lessons.length !== expectedCount) {
        fail("Chapter " + expectedChapter + " has " + chapter.lessons.length + " lessons; expected " + expectedCount + ".");
      }

      const required = isArray(chapter.requiredTopicsUr)
        ? chapter.requiredTopicsUr.filter((topic) => typeof topic === "string")
        : [];
      if (required.length === 0) {
        fail("Chapter " + expectedChapter + " has no requiredTopicsUr inventory.");
      }
      const covered = new Set(
        chapter.lessons.flatMap((lesson) =>
          isArray(lesson.coveredTopicsUr)
            ? lesson.coveredTopicsUr.filter((topic) => typeof topic === "string")
            : [],
        ),
      );
      for (const topic of required) {
        if (!covered.has(topic)) {
          fail("Chapter " + expectedChapter + " topic is not covered by any lesson: " + topic);
        }
      }
    });

    for (const lesson of allLessons) {
      const expected = expectedOrder.get(lesson.uniqueLessonCode);
      if (expected) {
        if (lesson.chapter?.orderIndex !== expected.chapter) {
          fail(lesson.uniqueLessonCode + ": linked to the wrong chapter.");
        }
        if (lesson.orderIndex !== expected.orderIndex) {
          fail(lesson.uniqueLessonCode + ": expected global orderIndex " + expected.orderIndex + ", found " + lesson.orderIndex + ".");
        }
        if (lesson.module?.orderIndex !== expected.moduleOrder) {
          fail(lesson.uniqueLessonCode + ": expected module " + expected.moduleOrder + ", found " +
            (lesson.module?.orderIndex ?? "null") + ".");
        }
      }

      if (!isArray(lesson.learningObjectivesUr) || lesson.learningObjectivesUr.length !== 3) {
        fail(lesson.uniqueLessonCode + ": expected exactly three learning objectives.");
      }
      if (!Number.isInteger(lesson.estimatedDurationMinutes) ||
          lesson.estimatedDurationMinutes < 20 ||
          lesson.estimatedDurationMinutes > 60) {
        fail(lesson.uniqueLessonCode + ": estimated duration is outside the 20–60 minute range.");
      }

      verifyBlockIntegrity(lesson, corpus);
      verifyLessonWorkflow(lesson);
    }

    const lessonIds = allLessons.map((lesson) => lesson.id);
    if (lessonIds.length > 0) {
      const auditRows = await prisma.auditLog.findMany({
        where: {
          entityType: "Lesson",
          action: "lesson.publish",
          entityId: { in: lessonIds },
        },
        select: { entityId: true },
      });
      const auditedIds = new Set(auditRows.map((row) => row.entityId));
      for (const lesson of allLessons) {
        if (!auditedIds.has(lesson.id)) {
          fail(lesson.uniqueLessonCode + ": missing lesson.publish audit log.");
        }
      }
    }
  }

  const curriculumVersions = await prisma.curriculumVersion.findMany({
    where: { versionLabel: CURRICULUM_VERSION_LABEL },
    include: {
      program: { select: { familyKey: true, variantKey: true, durationYears: true } },
    },
  });

  if (curriculumVersions.length !== 5) {
    fail("Expected five Release-3 CurriculumVersion rows (one per programme variant); found " +
      curriculumVersions.length + ".");
  }
  for (const version of curriculumVersions) {
    if (version.status !== "DRAFT") {
      fail("CurriculumVersion for " + version.program.familyKey + "/" +
        version.program.variantKey + " must remain DRAFT until the scholar-review gate is met.");
    }
  }

  console.log("");
  console.log("Release 3 — Al-Kafiya database verification");
  console.log("Lessons inspected: " + checkedLessonCount + " / 61");
  console.log("Arabic passage blocks inspected: " + checkedArabicPassageCount);
  console.log("Matn-labelled quotations checked against canonical corpus: " + checkedMatnQuotationCount);
  console.log("Lessons still pending source verification: " + pendingSourceVerificationCount);
  console.log("Lessons without a citation-verified review record: " + pendingCitationReviewCount);
  console.log("Curriculum versions found: " + curriculumVersions.length + " / 5");

  if (warnings.length > 0) {
    console.log("");
    console.log("WARNINGS");
    for (const warning of warnings) console.log(" - " + warning);
  }

  if (errors.length > 0) {
    console.error("");
    console.error("FAILED: " + errors.length + " verification issue(s).");
    for (const error of errors) console.error(" - " + error);
    process.exitCode = 1;
  } else {
    console.log("");
    console.log("PASS: persisted lesson, coverage, block-pairing, workflow, audit and draft-version checks are green.");
  }

  console.log("");
  console.log("HUMAN GATE OPEN: this script cannot certify qualified scholarly review.");
  console.log("Do not activate the five CurriculumVersion rows until independent scholar review and source/citation verification are completed.");
}

main()
  .catch((error) => {
    console.error("Release 3 verification could not complete:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
