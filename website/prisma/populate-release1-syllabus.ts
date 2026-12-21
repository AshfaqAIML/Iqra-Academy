/**
 * Release 1 — detailed syllabus population (Arabic Foundations + Mizan al-Sarf).
 *
 * Builds on Prompt 11 (curriculum mapping) and Prompt 12 (lesson production),
 * PRESERVING every existing row (permanent rule 15):
 *   - Mizan al-Sarf: chapters 1–2 untouched in position, their published
 *     lessons and topic lists intact; old chapter 3 keeps its row/id but moves
 *     to position 4 with an accurate مشتقات title and extended topics; new
 *     verified chapters 3 (تصریف کے قاعدے) and 5 (تشعیب و منشعب) are added.
 *   - Arabic Foundations: new ACADEMY_DESIGNED course book (author + 8
 *     chapters + 4 modules + 42 planned lessons) — never attributed to an
 *     institution or classical text.
 *   - Per-programme mapping-owned coverage (MappedChapter + lessonsPolicyUr)
 *     for all five programme variants; the seven-year and eight-year variants
 *     get their OWN coverage rows (independence rule 3).
 *   - Planned lessons are DRAFT rows only — never marked reviewed/published
 *     (rules 13, 19). Content production happens through Prompt 12.
 *
 * Idempotent: safe to re-run (state-aware upserts by code / natural keys).
 *
 * Run AFTER populate-catalog + populate-curriculum + populate-curriculum-mapping:
 *   npx tsx prisma/populate-release1-syllabus.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { buildSearchText } from "../src/lib/arabic";
import {
  MIZAN_CHAPTERS,
  MIZAN_MODULES,
  MIZAN_PLANNED_LESSONS,
  MIZAN_COVERAGE,
  MIZAN_ASSESSMENT_PLAN_UR,
  MIZAN_VERIFICATION_NOTE_UR,
} from "./content/release1-mizan-syllabus";
import {
  AF_AUTHOR,
  AF_BOOK,
  AF_CHAPTERS,
  AF_MODULES,
  AF_PLANNED_LESSONS,
  AF_COVERAGE,
  AF_ASSESSMENT_PLAN_UR,
  AF_BOOK_MAPPING_SCOPES,
} from "./content/release1-arabic-foundations";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

const FAMILY: Record<string, { familyKey: string; variantKey: string }> = {
  "three-year": { familyKey: "A", variantKey: "STANDARD" },
  "five-year": { familyKey: "B", variantKey: "STANDARD" },
  "seven-year": { familyKey: "C", variantKey: "SEVEN_YEAR" },
  "eight-year": { familyKey: "C", variantKey: "EIGHT_YEAR" },
  "fifteen-year": { familyKey: "D", variantKey: "STANDARD" },
};

const OLD_CH3_TITLE = "باب سوم: اسم، فعل اور حرف کی صرفی احوال";

async function main() {
  console.log("Release 1 — detailed syllabus population");

  const mizan = await prisma.book.findUnique({ where: { slug: "mizan-as-sarf" } });
  if (!mizan) throw new Error("mizan-as-sarf missing — run populate-catalog first");
  const sarf = await prisma.subject.findFirst({ where: { slug: "ilm-us-sarf" } });
  if (!sarf) throw new Error("subject ilm-us-sarf missing");
  const arabic = await prisma.subject.findFirst({ where: { slug: "arabic-language" } });
  if (!arabic) throw new Error("subject arabic-language missing");

  /* ---------- 1. Mizan al-Sarf: chapter inventory ---------- */
  console.log("1) Mizan al-Sarf — verified chapter inventory");
  // 1a. one-time migration: the old placeholder chapter 3 moves to position 4
  const chAt3 = await prisma.bookChapter.findUnique({
    where: { bookId_orderIndex: { bookId: mizan.id, orderIndex: 3 } },
  });
  if (chAt3 && chAt3.titleUr === OLD_CH3_TITLE) {
    await prisma.bookChapter.update({
      where: { id: chAt3.id },
      data: { orderIndex: 4 },
    });
    console.log("   old chapter 3 → position 4 (مشتقات — title correction below)");
  }
  // 1b. desired end state for all five chapters
  for (const spec of MIZAN_CHAPTERS) {
    const existing = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: mizan.id, orderIndex: spec.order } },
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
          bookId: mizan.id,
          orderIndex: spec.order,
          titleUr: spec.titleUr,
          titleAr: null,
          requiredTopicsUr: spec.requiredTopicsUr as never,
        },
      });
      console.log(`   + chapter ${spec.order}: ${spec.titleUr}`);
    }
  }
  // 1c. honest provenance note (contested authorship kept explicit)
  await prisma.book.update({
    where: { id: mizan.id },
    data: { verificationNoteUr: MIZAN_VERIFICATION_NOTE_UR },
  });
  const mizanChapters = await prisma.bookChapter.findMany({
    where: { bookId: mizan.id, deletedAt: null },
    orderBy: { orderIndex: "asc" },
  });
  if (mizanChapters.length !== MIZAN_CHAPTERS.length) {
    throw new Error(`expected 5 mizan chapters, found ${mizanChapters.length}`);
  }

  /* ---------- 2. Mizan modules + lesson assignment ---------- */
  console.log("2) Mizan al-Sarf — modules + planned lessons");
  for (const m of MIZAN_MODULES) {
    const existing = await prisma.module.findUnique({
      where: { bookId_orderIndex: { bookId: mizan.id, orderIndex: m.order } },
    });
    if (!existing) {
      await prisma.module.create({
        data: { bookId: mizan.id, orderIndex: m.order, titleUr: m.titleUr },
      });
    }
  }
  const mizanModuleByOrder = new Map(
    (await prisma.module.findMany({ where: { bookId: mizan.id } })).map((m) => [m.orderIndex, m.id]),
  );
  const chapterModule = (chapterOrder: number): number | undefined => {
    for (const m of MIZAN_MODULES) if (m.chapters.includes(chapterOrder)) return m.order;
    return undefined;
  };

  // 2a. planned lessons (DRAFT rows — upsert by stable code)
  let plannedMizan = 0;
  for (const l of MIZAN_PLANNED_LESSONS) {
    const ch = mizanChapters[l.chapter - 1];
    await prisma.lesson.upsert({
      where: { uniqueLessonCode: l.code },
      update: {
        titleUr: l.titleUr,
        chapterId: ch.id,
        moduleId: mizanModuleByOrder.get(chapterModule(l.chapter)!) ?? null,
        estimatedDurationMinutes: l.minutes,
        learningObjectivesUr: l.objectivesUr as never,
        prerequisitesUr: l.prerequisitesUr as never,
        searchTextNormalized: buildSearchText(l.titleUr, l.code),
      },
      create: {
        uniqueLessonCode: l.code,
        bookId: mizan.id,
        chapterId: ch.id,
        moduleId: mizanModuleByOrder.get(chapterModule(l.chapter)!) ?? null,
        subjectId: sarf.id,
        orderIndex: l.orderIndex,
        titleUr: l.titleUr,
        estimatedDurationMinutes: l.minutes,
        learningObjectivesUr: l.objectivesUr as never,
        prerequisitesUr: l.prerequisitesUr as never,
        searchTextNormalized: buildSearchText(l.titleUr, l.code),
      },
    });
    plannedMizan++;
  }
  // 2b. attach the five published lessons to their modules (position only)
  for (const l of await prisma.lesson.findMany({ where: { bookId: mizan.id } })) {
    const chOrder = mizanChapters.findIndex((c) => c.id === l.chapterId) + 1;
    if (chOrder > 0) {
      const mOrder = chapterModule(chOrder);
      const mId = mOrder ? (mizanModuleByOrder.get(mOrder) ?? null) : null;
      if (l.moduleId !== mId) {
        await prisma.lesson.update({ where: { id: l.id }, data: { moduleId: mId } });
      }
    }
  }
  console.log(`   planned lessons: ${plannedMizan} (5 published preserved)`);

  /* ---------- 3. Arabic Foundations: author + book ---------- */
  console.log("3) Arabic Foundations — Academy course book");
  let afAuthor = await prisma.author.findFirst({ where: { nameUr: AF_AUTHOR.nameUr } });
  if (!afAuthor) {
    afAuthor = await prisma.author.create({
      data: {
        slug: "dars-e-nizami-online-academy-curriculum-board",
        nameUr: AF_AUTHOR.nameUr,
        nameAr: AF_AUTHOR.nameAr,
        nameEn: AF_AUTHOR.nameEn,
        bioUr: AF_AUTHOR.bioUr,
      },
    });
    console.log("   + institutional author record (Academy curriculum board)");
  }
  let afBook = await prisma.book.findUnique({ where: { slug: AF_BOOK.slug } });
  if (!afBook) {
    afBook = await prisma.book.create({
      data: {
        slug: AF_BOOK.slug,
        titleAr: AF_BOOK.titleAr,
        titleUr: AF_BOOK.titleUr,
        titleEn: AF_BOOK.titleEn,
        authorId: afAuthor.id,
        subjectId: arabic.id,
        historicalPeriodUr: AF_BOOK.historicalPeriodUr,
        descriptionUr: AF_BOOK.descriptionUr,
        originalLanguage: "URDU",
        copyrightStatus: "LICENSED",
        academicImportanceUr: AF_BOOK.academicImportanceUr,
        verificationStatus: "VERIFIED",
        verificationNoteUr: AF_BOOK.verificationNoteUr,
        searchTextNormalized: buildSearchText(AF_BOOK.titleUr, AF_BOOK.titleAr, AF_BOOK.titleEn),
      },
    });
    console.log(`   + book: ${AF_BOOK.titleUr} (ACADEMY_DESIGNED)`);
  }
  for (const spec of AF_CHAPTERS) {
    const existing = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: afBook.id, orderIndex: spec.order } },
    });
    if (existing) {
      await prisma.bookChapter.update({
        where: { id: existing.id },
        data: { titleUr: spec.titleUr, requiredTopicsUr: spec.requiredTopicsUr as never },
      });
    } else {
      await prisma.bookChapter.create({
        data: {
          bookId: afBook.id,
          orderIndex: spec.order,
          titleUr: spec.titleUr,
          titleAr: null,
          requiredTopicsUr: spec.requiredTopicsUr as never,
        },
      });
    }
  }
  const afChapters = await prisma.bookChapter.findMany({
    where: { bookId: afBook.id },
    orderBy: { orderIndex: "asc" },
  });
  for (const m of AF_MODULES) {
    const existing = await prisma.module.findUnique({
      where: { bookId_orderIndex: { bookId: afBook.id, orderIndex: m.order } },
    });
    if (!existing) {
      await prisma.module.create({
        data: { bookId: afBook.id, orderIndex: m.order, titleUr: m.titleUr },
      });
    }
  }
  const afModuleByOrder = new Map(
    (await prisma.module.findMany({ where: { bookId: afBook.id } })).map((m) => [m.orderIndex, m.id]),
  );
  let plannedAf = 0;
  for (const l of AF_PLANNED_LESSONS) {
    const ch = afChapters[l.chapter - 1];
    const mOrder = AF_MODULES.find((m) => m.chapters.includes(l.chapter))?.order;
    await prisma.lesson.upsert({
      where: { uniqueLessonCode: l.code },
      update: {
        titleUr: l.titleUr,
        chapterId: ch.id,
        moduleId: mOrder ? (afModuleByOrder.get(mOrder) ?? null) : null,
        estimatedDurationMinutes: l.minutes,
        learningObjectivesUr: l.objectivesUr as never,
        prerequisitesUr: l.prerequisitesUr as never,
        searchTextNormalized: buildSearchText(l.titleUr, l.code),
      },
      create: {
        uniqueLessonCode: l.code,
        bookId: afBook.id,
        chapterId: ch.id,
        moduleId: mOrder ? (afModuleByOrder.get(mOrder) ?? null) : null,
        subjectId: arabic.id,
        orderIndex: l.orderIndex,
        titleUr: l.titleUr,
        estimatedDurationMinutes: l.minutes,
        learningObjectivesUr: l.objectivesUr as never,
        prerequisitesUr: l.prerequisitesUr as never,
        searchTextNormalized: buildSearchText(l.titleUr, l.code),
      },
    });
    plannedAf++;
  }
  console.log(`   chapters: ${afChapters.length}, planned lessons: ${plannedAf}`);

  /* ---------- 4. Mapping-owned coverage (all five variants) ---------- */
  console.log("4) per-programme chapter coverage (MappedChapter + policy)");
  type CoverageEntry = { bookSlug: string; subjectSlug: string; coverage: Record<string, { chapters: number[]; policyUr: string }>; scope?: Record<string, string>; assessmentUr?: string };
  const jobs: CoverageEntry[] = [
    { bookSlug: "mizan-as-sarf", subjectSlug: "ilm-us-sarf", coverage: MIZAN_COVERAGE, assessmentUr: MIZAN_ASSESSMENT_PLAN_UR },
    { bookSlug: "arabic-foundations", subjectSlug: "arabic-language", coverage: AF_COVERAGE, scope: AF_BOOK_MAPPING_SCOPES, assessmentUr: AF_ASSESSMENT_PLAN_UR },
  ];

  const expectedKeys = new Set([...Object.keys(MIZAN_COVERAGE), ...Object.keys(AF_COVERAGE)]);
  const resolvedKeys = new Set<string>();
  let coverageRows = 0;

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
    if (!program) throw new Error(`programme missing: ${slug}`);

    for (const job of jobs) {
      const chapters = job.bookSlug === "mizan-as-sarf" ? mizanChapters : afChapters;
      const book = job.bookSlug === "mizan-as-sarf" ? mizan : afBook;

      for (const year of program.years) {
        for (const mapping of year.mappings) {
          if (mapping.subject.slug !== job.subjectSlug) continue;
          const key = `${slug}|${year.yearNumber}`;
          const sel = job.coverage[key];
          if (!sel) continue;
          resolvedKeys.add(`${key}|${job.bookSlug}`);

          // ProgrammeBookMapping (creates the Academy book mapping; mizan's exists)
          let bookMapping = mapping.bookMappings.find((bm) => bm.bookId === book.id);
          if (!bookMapping) {
            bookMapping = await prisma.programBookMapping.create({
              data: {
                subjectMappingId: mapping.id,
                bookId: book.id,
                isPrimary: true,
                orderIndex: 0,
                objectivesUr: job.scope?.[key] ?? "تفصیلی نصابی خاکہ — ریلیز ۱۔",
              },
            });
            console.log(`   + book mapping: ${slug} Y${year.yearNumber} ← ${job.bookSlug}`);
          } else if (job.scope?.[key] && bookMapping.objectivesUr !== job.scope[key]) {
            await prisma.programBookMapping.update({
              where: { id: bookMapping.id },
              data: { objectivesUr: job.scope[key] },
            });
          }

          // MappedChapter rows (mapping-owned coverage + lesson policy)
          for (const n of sel.chapters) {
            const chapter = chapters[n - 1];
            await prisma.mappedChapter.upsert({
              where: {
                bookMappingId_bookChapterId: {
                  bookMappingId: bookMapping.id,
                  bookChapterId: chapter.id,
                },
              },
              update: { orderIndex: n, lessonsPolicyUr: sel.policyUr },
              create: {
                bookMappingId: bookMapping.id,
                bookChapterId: chapter.id,
                orderIndex: n,
                lessonsPolicyUr: sel.policyUr,
              },
            });
            coverageRows++;
          }

          // assessment-structure note appended once per mapping
          if (job.assessmentUr && mapping.assessmentRequirementsUr && !mapping.assessmentRequirementsUr.includes("ریلیز-۱")) {
            await prisma.programSubjectMapping.update({
              where: { id: mapping.id },
              data: {
                assessmentRequirementsUr: `${mapping.assessmentRequirementsUr} ${job.assessmentUr}`,
              },
            });
          } else if (job.assessmentUr && !mapping.assessmentRequirementsUr) {
            await prisma.programSubjectMapping.update({
              where: { id: mapping.id },
              data: { assessmentRequirementsUr: job.assessmentUr },
            });
          }
        }
      }
    }
  }
  const unresolved: string[] = [];
  for (const k of expectedKeys) {
    const bookSlug = Object.keys(MIZAN_COVERAGE).includes(k) ? "mizan-as-sarf" : "arabic-foundations";
    if (!resolvedKeys.has(`${k}|${bookSlug}`)) unresolved.push(`${k} (${bookSlug})`);
  }
  if (unresolved.length > 0) {
    throw new Error(`coverage keys that did not resolve to a programme mapping: ${unresolved.join(", ")}`);
  }
  console.log(`   coverage rows upserted: ${coverageRows}; all ${expectedKeys.size} mapping keys resolved`);

  /* ---------- 5. CurriculumVersion (Release-1 syllabus record) ---------- */
  console.log("5) CurriculumVersion — ریلیز-۱ تفصیلی نصاب");
  const notesUr =
    "ریلیز-۱ کے دو کورسز کا تفصیلی نصاب: (۱) بنیادی تعلیمِ عربی — اکیڈمی ڈیزائن کردہ کورس کتاب (۸ ابواب، ۴ منصوبہ ماڈیول، ۴۲ منصوبہ اسباق)؛ (۲) میزان الصرف — تصدیق شدہ کتابی ساخت (۵ ابواب، ۴ ماڈیول، ۲۱ اسباق: ۵ مطبوعہ + ۱۶ منصوبہ)۔ ذرائع: دو آزاد درسی سلسلوں سے صفحہ وار ساخت کی تصدیق + مصنفیت کی متعاصر تحقیق۔ اکیڈمی جائزہ زیرِ انتظار — مکمل تصدیق سے پہلے کسی حصے کو مکمل نہیں سمجھا جائے گا۔";
  for (const [slug, fam] of Object.entries(FAMILY)) {
    const program = await prisma.curriculumProgram.findFirst({
      where: { familyKey: fam.familyKey, variantKey: fam.variantKey, deletedAt: null },
    });
    if (!program) throw new Error(`programme missing: ${slug}`);
    await prisma.curriculumVersion.upsert({
      where: {
        programId_versionLabel: {
          programId: program.id,
          versionLabel: "ریلیز-۱: تفصیلی نصاب",
        },
      },
      update: { status: "ACTIVE", notesUr },
      create: {
        programId: program.id,
        versionLabel: "ریلیز-۱: تفصیلی نصاب",
        status: "ACTIVE",
        publishedAt: new Date(),
        notesUr,
      },
    });
  }

  /* ---------- summary ---------- */
  const lessonsMizan = await prisma.lesson.count({ where: { bookId: mizan.id } });
  const lessonsAf = await prisma.lesson.count({ where: { bookId: afBook.id } });
  const mapped = await prisma.mappedChapter.count();
  const modules = await prisma.module.count();
  console.log(
    `\nsummary: mizanLessons=${lessonsMizan} afLessons=${lessonsAf} modules=${modules} mappedChapters=${mapped}`,
  );
  console.log("Release 1 syllabus population complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
