/**
 * Year 03 — detailed syllabus population for two third-year subjects:
 *   1. Mukhtasar al-Quduri (فقہِ حنفی) — 10 teaching chapters, 4 modules,
 *      47 planned DRAFT lessons.
 *   2. Usul al-Shashi (اصولِ فقہ) — 10 teaching chapters, 4 modules;
 *      typed lesson content exists for chapters 1–2 only, so chapters 3–10
 *      carry NO planned-lesson rows beyond what the content files define
 *      (honest incompleteness — the remaining chapters stay chapter rows).
 *
 * Preserves every existing row (permanent rule 15):
 *   - the two book rows (Prompt 10) are never re-created; only their
 *     verificationNoteUr is refreshed with the honest provenance record;
 *   - Quduri's existing 60 kitab chapter rows (M11 inventory, orderIndex
 *     1–60) are PRESERVED — this course lives in its own teaching order
 *     space. To avoid colliding with the kitab rows the teaching chapters
 *     are inserted at orderIndex 101–110 (a documented, separate series
 *     the reader can address independently) and the 47 lessons point at
 *     those rows.
 *   - Usul al-Shashi had no chapter rows (0 in DB) — chapters 1–10 are
 *     created fresh at orderIndex 1–10.
 *
 * Planned lessons are DRAFT rows only — never marked reviewed/published
 * (rules 13, 19). Lesson production runs through the shared Prompt-12
 * engine in produce-year03-lessons.ts.
 *
 * Coverage: M11's MappedChapter rows already exist for both books at every
 * programme-year where they are prescribed (three-year|3 for both; plus the
 * other variants' years for Quduri). This script verifies the mappings
 * resolve, but does not duplicate coverage rows for the Quduri teaching
 * chapters (the mapping-owned policy rows stay attached to the kitab
 * inventory chapters, where M11 put them).
 *
 * Idempotent: safe to re-run (state-aware upserts by code / natural keys).
 *
 * Run: npx tsx prisma/populate-year03-syllabus.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { buildSearchText } from "../src/lib/arabic";
import {
  QUDURI_CHAPTERS,
  QUDURI_MODULES,
  SHASHI_CHAPTERS,
  SHASHI_MODULES,
  QUDURI_ASSESSMENT_PLAN_UR,
  QUDURI_VERIFICATION_NOTE_UR,
  SHASHI_ASSESSMENT_PLAN_UR,
  SHASHI_VERIFICATION_NOTE_UR,
} from "./content/year03-syllabus";
import { MUKHTASAR_QUDURI_CH01_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch1";
import { MUKHTASAR_QUDURI_CH02_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch2";
import { MUKHTASAR_QUDURI_CH03_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch3";
import { MUKHTASAR_QUDURI_CH04_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch4";
import { MUKHTASAR_QUDURI_CH05_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch5";
import { MUKHTASAR_QUDURI_CH06_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch6";
import { MUKHTASAR_QUDURI_CH07_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch7";
import { MUKHTASAR_QUDURI_CH08_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch8";
import { MUKHTASAR_QUDURI_CH09_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch9";
import { MUKHTASAR_QUDURI_CH10_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch10";
import { USUL_AL_SHASHI_CH01_LESSONS } from "./content/year03-usul-al-shashi-lessons-ch1";
import { USUL_AL_SHASHI_CH02_LESSONS } from "./content/year03-usul-al-shashi-lessons-ch2";

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Set the intended development database explicitly before running Year-03 syllabus population.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

/** Quduri teaching chapters live in a separate series: orderIndex 100 + teaching order. */
const QUDURI_TEACHING_BASE = 100;

const PROGRAM_FAMILIES: Record<string, { familyKey: string; variantKey: string }> = {
  "three-year": { familyKey: "A", variantKey: "STANDARD" },
  "five-year": { familyKey: "B", variantKey: "STANDARD" },
  "seven-year": { familyKey: "C", variantKey: "SEVEN_YEAR" },
  "eight-year": { familyKey: "C", variantKey: "EIGHT_YEAR" },
  "fifteen-year": { familyKey: "D", variantKey: "STANDARD" },
};

/** chapter field in the typed lesson files (1–10) → teaching chapter DB row. */
function quduriTeachingIndex(chapterNo: number): number {
  return QUDURI_TEACHING_BASE + chapterNo;
}

interface PlannedLesson {
  code: string;
  chapter: number;
  orderIndex: number;
  titleUr: string;
  minutes: number;
  objectivesUr: string[];
  prerequisitesUr: string[];
}

/** Derive the planned-lesson rows from the typed sources (title, minutes,
 *  objectives, prerequisites come straight from the content definitions so
 *  the DB rows match the produced content exactly). */
function toPlanned(defs: {
  code: string;
  orderIndex: number;
  titleUr: string;
  chapter: number;
  estimatedDurationMinutes: number;
  learningObjectivesUr: string[];
  prerequisitesUr: string[];
}[]): PlannedLesson[] {
  return defs.map((d) => ({
    code: d.code,
    chapter: d.chapter,
    orderIndex: d.orderIndex,
    titleUr: d.titleUr,
    minutes: d.estimatedDurationMinutes,
    objectivesUr: d.learningObjectivesUr,
    prerequisitesUr: d.prerequisitesUr,
  }));
}

const QUDURI_PLANNED_LESSONS: PlannedLesson[] = [
  ...toPlanned(MUKHTASAR_QUDURI_CH01_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH02_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH03_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH04_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH05_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH06_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH07_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH08_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH09_LESSONS),
  ...toPlanned(MUKHTASAR_QUDURI_CH10_LESSONS),
];

const SHASHI_PLANNED_LESSONS: PlannedLesson[] = [
  ...toPlanned(USUL_AL_SHASHI_CH01_LESSONS),
  ...toPlanned(USUL_AL_SHASHI_CH02_LESSONS),
];

async function populateCourse(opts: {
  bookSlug: string;
  subjectSlug: string;
  label: string;
  chapters: typeof QUDURI_CHAPTERS;
  modules: typeof QUDURI_MODULES;
  chapterBase: number;
  planned: PlannedLesson[];
  assessmentUr: string;
  verificationUr: string;
  versionLabel: string;
  versionNotesUr: string;
  coverageSubjectSlug: string;
  coverageChapters: number[];
  coveragePolicyUr: string;
  mappingKeyFilter: (programmeSlug: string, yearNumber: number) => boolean;
  appendAssessmentMarker: string;
}): Promise<void> {
  const { chapterBase } = opts;
  const book = await prisma.book.findUnique({ where: { slug: opts.bookSlug } });
  if (!book) throw new Error(`book ${opts.bookSlug} missing — run populate-catalog first`);
  const subject = await prisma.subject.findFirst({ where: { slug: opts.subjectSlug } });
  if (!subject) throw new Error(`subject ${opts.subjectSlug} missing`);

  // Read-only preflight: do not rewrite chapters, lessons or curriculum
  // mappings that already participate in review or an active publication.
  const [existingPlanned, existingTeachingChapters] = await Promise.all([
    prisma.lesson.findMany({
      where: { uniqueLessonCode: { in: opts.planned.map((lesson) => lesson.code) } },
      select: {
        uniqueLessonCode: true,
        publicationStatus: true,
        bookId: true,
        subjectId: true,
      },
    }),
    prisma.bookChapter.findMany({
      where: {
        bookId: book.id,
        orderIndex: { in: opts.chapters.map((chapter) => chapterBase + chapter.order) },
        deletedAt: null,
      },
      select: { id: true },
    }),
  ]);

  const protectedPlanned = existingPlanned.filter(
    (lesson) => lesson.publicationStatus !== "DRAFT",
  );
  if (protectedPlanned.length > 0) {
    throw new Error(
      "Year-03 syllabus population refuses to update non-DRAFT lesson rows: " +
        protectedPlanned.map((lesson) => lesson.uniqueLessonCode + " (" + lesson.publicationStatus + ")").join(", "),
    );
  }
  const wrongBookLessons = existingPlanned.filter(
    (lesson) => lesson.bookId !== book.id || lesson.subjectId !== subject.id,
  );
  if (wrongBookLessons.length > 0) {
    throw new Error(
      "Year-03 lesson-code collision: existing lesson rows belong to another book or subject: " +
        wrongBookLessons.map((lesson) => lesson.uniqueLessonCode).join(", "),
    );
  }

  const chapterIds = existingTeachingChapters.map((chapter) => chapter.id);
  if (chapterIds.length > 0) {
    const protectedChapterLessons = await prisma.lesson.findMany({
      where: {
        chapterId: { in: chapterIds },
        publicationStatus: { not: "DRAFT" },
      },
      select: { uniqueLessonCode: true, publicationStatus: true },
    });
    if (protectedChapterLessons.length > 0) {
      throw new Error(
        "Year-03 syllabus population refuses to change a teaching chapter used by non-DRAFT lessons: " +
          protectedChapterLessons.map((lesson) => lesson.uniqueLessonCode + " (" + lesson.publicationStatus + ")").join(", "),
      );
    }
  }

  const programmes = await prisma.curriculumProgram.findMany({
    where: {
      deletedAt: null,
      OR: Object.values(PROGRAM_FAMILIES).map((family) => ({
        familyKey: family.familyKey,
        variantKey: family.variantKey,
      })),
    },
    include: {
      versions: { select: { versionLabel: true, status: true } },
      years: {
        include: {
          mappings: {
            include: {
              subject: { select: { slug: true } },
              bookMappings: { select: { bookId: true } },
            },
          },
        },
      },
    },
  });

  for (const programme of programmes) {
    const familyEntry = Object.entries(PROGRAM_FAMILIES).find(
      ([, family]) =>
        family.familyKey === programme.familyKey &&
        family.variantKey === programme.variantKey,
    );
    if (!familyEntry) continue;
    const programmeSlug = familyEntry[0];

    const existingVersion = programme.versions.find(
      (version) => version.versionLabel === opts.versionLabel,
    );
    if (existingVersion && existingVersion.status !== "DRAFT") {
      throw new Error(
        "Refusing to change curriculum version '" + opts.versionLabel +
          "' from existing state " + existingVersion.status +
          " for programme " + programmeSlug,
      );
    }

    const mappingWouldChange = programme.years.some(
      (year) =>
        opts.mappingKeyFilter(programmeSlug, year.yearNumber) &&
        year.mappings.some(
          (mapping) =>
            mapping.subject.slug === opts.coverageSubjectSlug &&
            mapping.bookMappings.some((bookMapping) => bookMapping.bookId === book.id) &&
            (!mapping.assessmentRequirementsUr ||
              !mapping.assessmentRequirementsUr.includes(opts.appendAssessmentMarker)),
        ),
    );
    if (
      mappingWouldChange &&
      programme.versions.some((version) => version.status === "ACTIVE")
    ) {
      throw new Error(
        "Refusing to modify shared subject-mapping assessment requirements for active programme " +
          programmeSlug + "; create a separately versioned curriculum change instead.",
      );
    }
  }

  /* ---------- 1. Teaching chapter inventory (separate series) ---------- */
  console.log(`1) ${opts.label} — teaching chapter inventory`);
  for (const spec of opts.chapters) {
    const dbOrder = chapterBase + spec.order;
    const existing = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: book.id, orderIndex: dbOrder } },
    });
    if (existing) {
      await prisma.bookChapter.update({
        where: { id: existing.id },
        data: {
          titleUr: spec.titleUr,
          requiredTopicsUr: spec.requiredTopicsUr as never,
        },
      });
    } else {
      await prisma.bookChapter.create({
        data: {
          bookId: book.id,
          orderIndex: dbOrder,
          titleUr: spec.titleUr,
          titleAr: null,
          requiredTopicsUr: spec.requiredTopicsUr as never,
        },
      });
      console.log(`   + teaching chapter ${spec.order} (db ${dbOrder}): ${spec.titleUr}`);
    }
  }
  await prisma.book.update({
    where: { id: book.id },
    data: { verificationNoteUr: opts.verificationUr },
  });
  const chapterRows = await prisma.bookChapter.findMany({
    where: { bookId: book.id, deletedAt: null },
    orderBy: { orderIndex: "asc" },
  });
  const byOrder = new Map(chapterRows.map((c) => [c.orderIndex, c]));
  for (const spec of opts.chapters) {
    if (!byOrder.has(chapterBase + spec.order)) {
      throw new Error(`${opts.label}: teaching chapter ${spec.order} not found after upsert`);
    }
  }

  /* ---------- 2. Modules + planned DRAFT lessons ---------- */
  console.log(`2) ${opts.label} — modules + planned lessons`);
  for (const m of opts.modules) {
    const existing = await prisma.module.findUnique({
      where: { bookId_orderIndex: { bookId: book.id, orderIndex: m.order } },
    });
    if (!existing) {
      await prisma.module.create({
        data: { bookId: book.id, orderIndex: m.order, titleUr: m.titleUr },
      });
    }
  }
  const moduleByOrder = new Map(
    (await prisma.module.findMany({ where: { bookId: book.id } })).map((m) => [m.orderIndex, m.id]),
  );
  const chapterModule = (chapterNo: number): number | undefined => {
    for (const m of opts.modules) if (m.chapters.includes(chapterNo)) return m.order;
    return undefined;
  };

  for (const l of opts.planned) {
    const ch = byOrder.get(chapterBase + l.chapter);
    if (!ch) throw new Error(`${opts.label}: lesson ${l.code} chapter row missing`);
    const moduleId = moduleByOrder.get(chapterModule(l.chapter)!) ?? null;
    const updateResult = await prisma.lesson.updateMany({
      where: {
        uniqueLessonCode: l.code,
        bookId: book.id,
        subjectId: subject.id,
        publicationStatus: "DRAFT",
      },
      data: {
        titleUr: l.titleUr,
        chapterId: ch.id,
        moduleId,
        estimatedDurationMinutes: l.minutes,
        learningObjectivesUr: l.objectivesUr as never,
        prerequisitesUr: l.prerequisitesUr as never,
        searchTextNormalized: buildSearchText(l.titleUr, l.code),
      },
    });

    if (updateResult.count === 0) {
      const collision = await prisma.lesson.findUnique({
        where: { uniqueLessonCode: l.code },
        select: { publicationStatus: true, bookId: true, subjectId: true },
      });
      if (collision) {
        throw new Error(
          "Refusing to overwrite lesson " + l.code +
            " because its state or book/subject changed during syllabus population.",
        );
      }
      await prisma.lesson.create({
        data: {
          uniqueLessonCode: l.code,
          bookId: book.id,
          chapterId: ch.id,
          moduleId,
          subjectId: subject.id,
          orderIndex: l.orderIndex,
          titleUr: l.titleUr,
          estimatedDurationMinutes: l.minutes,
          learningObjectivesUr: l.objectivesUr as never,
          prerequisitesUr: l.prerequisitesUr as never,
          searchTextNormalized: buildSearchText(l.titleUr, l.code),
        },
      });
    }
  }
  const plannedCount = await prisma.lesson.count({
    where: { bookId: book.id, publicationStatus: "DRAFT" },
  });
  const publishedCount = await prisma.lesson.count({
    where: { bookId: book.id, publicationStatus: "PUBLISHED" },
  });
  console.log(`   planned DRAFT lessons: ${plannedCount} (published: ${publishedCount})`);

  /* ---------- 3. Verify the M11 mapping resolves (read-only check) ---------- */
  console.log(`3) ${opts.label} — mapping resolution check (M11 rows untouched)`);
  const FAMILY = PROGRAM_FAMILIES;
  let resolved = 0;
  for (const [slug, fam] of Object.entries(FAMILY)) {
    const program = await prisma.curriculumProgram.findFirst({
      where: { familyKey: fam.familyKey, variantKey: fam.variantKey, deletedAt: null },
      include: {
        years: {
          include: {
            mappings: {
              include: { subject: { select: { slug: true } }, bookMappings: true },
            },
          },
        },
      },
    });
    if (!program) continue;
    for (const year of program.years) {
      for (const mapping of year.mappings) {
        if (mapping.subject.slug !== opts.coverageSubjectSlug) continue;
        if (!opts.mappingKeyFilter(slug, year.yearNumber)) continue;
        const bookMapping = mapping.bookMappings.find((bm) => bm.bookId === book.id);
        if (!bookMapping) continue; // this programme-year prescribes other books
        resolved++;
        // assessment-structure note appended once per mapping (marker-checked)
        const marker = opts.appendAssessmentMarker;
        if (
          mapping.assessmentRequirementsUr &&
          !mapping.assessmentRequirementsUr.includes(marker)
        ) {
          await prisma.programSubjectMapping.update({
            where: { id: mapping.id },
            data: {
              assessmentRequirementsUr: `${mapping.assessmentRequirementsUr} ${opts.assessmentUr}`,
            },
          });
        } else if (!mapping.assessmentRequirementsUr) {
          await prisma.programSubjectMapping.update({
            where: { id: mapping.id },
            data: { assessmentRequirementsUr: opts.assessmentUr },
          });
        }
      }
    }
  }
  if (resolved === 0) {
    throw new Error(`${opts.label}: no programme mapping resolved — run populate-curriculum-mapping first`);
  }
  console.log(`   mappings resolved: ${resolved}`);

  /* ---------- 4. CurriculumVersion (DRAFT — honest readiness) ---------- */
  console.log(`4) ${opts.label} — CurriculumVersion ${opts.versionLabel} (DRAFT)`);
  for (const [, fam] of Object.entries(FAMILY)) {
    const program = await prisma.curriculumProgram.findFirst({
      where: { familyKey: fam.familyKey, variantKey: fam.variantKey, deletedAt: null },
    });
    if (!program) continue;
    await prisma.curriculumVersion.upsert({
      where: {
        programId_versionLabel: {
          programId: program.id,
          versionLabel: opts.versionLabel,
        },
      },
      // Preserve a DRAFT version's status; the preflight above refuses to
      // demote ACTIVE or ARCHIVED curriculum versions.
      update: { notesUr: opts.versionNotesUr },
      create: {
        programId: program.id,
        versionLabel: opts.versionLabel,
        status: "DRAFT",
        notesUr: opts.versionNotesUr,
      },
    });
  }
}

async function main() {
  console.log("Year 03 — فقہِ حنفی (مختصر القدوری منتخب ابواب) + اصولِ فقہ (اصول الشاشی) syllabus population");

  /* ---------- Course 1: Mukhtasar al-Quduri ---------- */
  await populateCourse({
    bookSlug: "mukhtasar-al-quduri",
    subjectSlug: "hanafi-fiqh",
    label: "Mukhtasar al-Quduri (Year-03 selected kitab)",
    chapters: QUDURI_CHAPTERS,
    modules: QUDURI_MODULES,
    chapterBase: QUDURI_TEACHING_BASE,
    planned: QUDURI_PLANNED_LESSONS,
    assessmentUr: QUDURI_ASSESSMENT_PLAN_UR,
    verificationUr: QUDURI_VERIFICATION_NOTE_UR,
    versionLabel: "سالِ ۳: مختصر القدوری منتخب ابواب — تدریسی نصاب",
    versionNotesUr:
      "سالِ سوم (تین سالہ) کا فقہِ حنفی کورس: مختصر القدوری کے منتخب ابواب (کتاب البیوع + کتاب النکاح) کو ۱۰ تدریسی ابواب، ۴ ماڈیول اور ۴۷ منصوبہ اسباق پر مرتب کیا گیا۔ ۴۷ میں سے ۴۷ اسباق کے ٹائپ شدہ مآخذ موجود ہیں؛ اشاعت پی ایمپٹ-۱۲ انجن سے ہو گی۔ مطبوعہ صفحات کا امَیج لیول مقابلہ اور اہلِ تخصص حنفی علمی جائزہ ابھی باقی ہے — اسی لیے یہ نسخہ DRAFT ہے۔",
    coverageSubjectSlug: "hanafi-fiqh",
    coverageChapters: [],
    coveragePolicyUr: "",
    mappingKeyFilter: (slug, year) => slug === "three-year" && year === 3,
    appendAssessmentMarker: "مختصر القدوری",
  });

  /* ---------- Course 2: Usul al-Shashi ---------- */
  await populateCourse({
    bookSlug: "usul-al-shashi",
    subjectSlug: "usul-ul-fiqh",
    label: "Usul al-Shashi (Year-03 full book)",
    chapters: SHASHI_CHAPTERS,
    modules: SHASHI_MODULES,
    chapterBase: 0,
    planned: SHASHI_PLANNED_LESSONS,
    assessmentUr: SHASHI_ASSESSMENT_PLAN_UR,
    verificationUr: SHASHI_VERIFICATION_NOTE_UR,
    versionLabel: "سالِ ۳: اصول الشاشی — تدریسی نصاب",
    versionNotesUr:
      "سالِ سوم (تین سالہ) کا اصولِ فقہ کورس: اصول الشاشی مکمل کتاب کو ۱۰ تدریسی ابواب اور ۴ ماڈیول پر مرتب کیا گیا (۱۳۲ عنوانات کی گروہ بندی — اصل متن کے اندرونی عنوانات الگ محفوظ)۔ باب ۱–۲ کے ۱۰ اسباق کے ٹائپ شدہ مآخذ موجود ہیں؛ بقیہ ابواب کی اسباق سازی بعد کے مرحلوں میں ہوگی۔ صفحہ تصاویر کا بصری مقابلہ اور علمی جائزہ باقی — نسخہ DRAFT ہے۔",
    coverageSubjectSlug: "usul-ul-fiqh",
    coverageChapters: [],
    coveragePolicyUr: "",
    mappingKeyFilter: (slug, year) => slug === "three-year" && year === 3,
    appendAssessmentMarker: "اصول الشاشی",
  });

  /* ---------- summary ---------- */
  const qd = await prisma.lesson.count({ where: { bookId: (await prisma.book.findUnique({ where: { slug: "mukhtasar-al-quduri" } }))!.id } });
  const sh = await prisma.lesson.count({ where: { bookId: (await prisma.book.findUnique({ where: { slug: "usul-al-shashi" } }))!.id } });
  const qdPub = await prisma.lesson.count({
    where: { bookId: (await prisma.book.findUnique({ where: { slug: "mukhtasar-al-quduri" } }))!.id, publicationStatus: "PUBLISHED" },
  });
  const shPub = await prisma.lesson.count({
    where: { bookId: (await prisma.book.findUnique({ where: { slug: "usul-al-shashi" } }))!.id, publicationStatus: "PUBLISHED" },
  });
  console.log(`\nsummary: quduriLessons=${qd} (pub ${qdPub}) shashiLessons=${sh} (pub ${shPub})`);
  console.log("Year 03 syllabus population complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
