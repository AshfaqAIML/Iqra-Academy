/**
 * Release 3 — الکافیہ (al-Kafiya) detailed syllabus population.
 *
 * Adds the verified Kafiya structure to the existing Prompt-10 book row,
 * PRESERVING every existing row (permanent rule 15):
 *   - book row (slug al-kafiya) is never re-created; only its
 *     verificationNoteUr is refreshed with the honest provenance record;
 *   - 12 teaching chapters over the edition's verified 102 matn headings
 *     (the matn's own order is preserved);
 *   - 6 modules;
 *   - 61 planned DRAFT lessons (never marked reviewed/published — rules
 *     13, 19; content production happens through the Prompt-12 engine in
 *     later rounds R3-1…R3-n);
 *   - per-programme MappedChapter coverage rows for the six programme-years
 *     the M10 mapping prescribes al-Kafiya at (the 7y variant gets its OWN
 *     two-year split — independence rule 3);
 *   - a CurriculumVersion per programme labelled "ریلیز-۳: الکافیہ
 *     تفصیلی نصاب" with status DRAFT — lesson production has not started,
 *     so an ACTIVE version would both overstate readiness and recreate the
 *     M12 "stray ACTIVE versions" finding. It is activated only when the
 *     lessons are produced and reviewed.
 *
 * Idempotent: safe to re-run (state-aware upserts by code / natural keys).
 *
 * Run AFTER populate-release2-syllabus.ts (needs the M10 mapping):
 *   npx tsx prisma/populate-release3-syllabus.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { buildSearchText } from "../src/lib/arabic";
import {
  KAFIYA_CHAPTERS,
  KAFIYA_MODULES,
  KAFIYA_PLANNED_LESSONS,
  KAFIYA_COVERAGE,
  KAFIYA_ASSESSMENT_PLAN_UR,
  KAFIYA_VERIFICATION_NOTE_UR,
} from "./content/release3-kafiya-syllabus";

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

async function main() {
  console.log("Release 3 — al-Kafiya (الکافیہ) detailed syllabus population");

  const kafiya = await prisma.book.findUnique({ where: { slug: "al-kafiya" } });
  if (!kafiya) throw new Error("book al-kafiya missing — run populate-catalog first");
  const nahw = await prisma.subject.findFirst({ where: { slug: "ilm-un-nahw" } });
  if (!nahw) throw new Error("subject ilm-un-nahw missing");

  /* ---------- 1. Chapter inventory (12 chapters over 102 verified matn headings) ---------- */
  console.log("1) al-Kafiya — verified chapter inventory");
  for (const spec of KAFIYA_CHAPTERS) {
    const existing = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: kafiya.id, orderIndex: spec.order } },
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
          bookId: kafiya.id,
          orderIndex: spec.order,
          titleUr: spec.titleUr,
          titleAr: null,
          requiredTopicsUr: spec.requiredTopicsUr as never,
        },
      });
      console.log(`   + chapter ${spec.order}: ${spec.titleUr}`);
    }
  }
  // honest provenance note (edition + teaching series + shuruh, all cited)
  await prisma.book.update({
    where: { id: kafiya.id },
    data: { verificationNoteUr: KAFIYA_VERIFICATION_NOTE_UR },
  });
  const chapters = await prisma.bookChapter.findMany({
    where: { bookId: kafiya.id, deletedAt: null },
    orderBy: { orderIndex: "asc" },
  });
  if (chapters.length !== KAFIYA_CHAPTERS.length) {
    throw new Error(`expected ${KAFIYA_CHAPTERS.length} al-kafiya chapters, found ${chapters.length}`);
  }

  /* ---------- 2. Modules + planned DRAFT lessons ---------- */
  console.log("2) al-Kafiya — modules + planned lessons");
  for (const m of KAFIYA_MODULES) {
    const existing = await prisma.module.findUnique({
      where: { bookId_orderIndex: { bookId: kafiya.id, orderIndex: m.order } },
    });
    if (!existing) {
      await prisma.module.create({
        data: { bookId: kafiya.id, orderIndex: m.order, titleUr: m.titleUr },
      });
    }
  }
  const moduleByOrder = new Map(
    (await prisma.module.findMany({ where: { bookId: kafiya.id } })).map((m) => [m.orderIndex, m.id]),
  );
  const chapterModule = (chapterOrder: number): number | undefined => {
    for (const m of KAFIYA_MODULES) if (m.chapters.includes(chapterOrder)) return m.order;
    return undefined;
  };

  for (const l of KAFIYA_PLANNED_LESSONS) {
    const ch = chapters[l.chapter - 1];
    await prisma.lesson.upsert({
      where: { uniqueLessonCode: l.code },
      update: {
        titleUr: l.titleUr,
        chapterId: ch.id,
        moduleId: moduleByOrder.get(chapterModule(l.chapter)!) ?? null,
        estimatedDurationMinutes: l.minutes,
        learningObjectivesUr: l.objectivesUr as never,
        prerequisitesUr: l.prerequisitesUr as never,
        searchTextNormalized: buildSearchText(l.titleUr, l.code),
      },
      create: {
        uniqueLessonCode: l.code,
        bookId: kafiya.id,
        chapterId: ch.id,
        moduleId: moduleByOrder.get(chapterModule(l.chapter)!) ?? null,
        subjectId: nahw.id,
        orderIndex: l.orderIndex,
        titleUr: l.titleUr,
        estimatedDurationMinutes: l.minutes,
        learningObjectivesUr: l.objectivesUr as never,
        prerequisitesUr: l.prerequisitesUr as never,
        searchTextNormalized: buildSearchText(l.titleUr, l.code),
      },
    });
  }
  const plannedCount = await prisma.lesson.count({
    where: { bookId: kafiya.id, publicationStatus: "DRAFT" },
  });
  const publishedCount = await prisma.lesson.count({
    where: { bookId: kafiya.id, publicationStatus: "PUBLISHED" },
  });
  console.log(`   planned DRAFT lessons: ${plannedCount} (published: ${publishedCount} — must be 0)`);

  /* ---------- 3. Mapping-owned coverage (six programme-years) ---------- */
  console.log("3) per-programme chapter coverage (MappedChapter + policy)");
  const expectedKeys = new Set(Object.keys(KAFIYA_COVERAGE));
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

    for (const year of program.years) {
      for (const mapping of year.mappings) {
        if (mapping.subject.slug !== "ilm-un-nahw") continue;
        const key = `${slug}|${year.yearNumber}`;
        const sel = KAFIYA_COVERAGE[key];
        if (!sel) continue;
        resolvedKeys.add(key);

        // ProgrammeBookMapping exists from Prompt 10 — verify it points at this book
        const bookMapping = mapping.bookMappings.find((bm) => bm.bookId === kafiya.id);
        if (!bookMapping) {
          throw new Error(
            `P10 book mapping for al-kafiya missing at ${key} — run populate-curriculum-mapping first`,
          );
        }
        if (!bookMapping.objectivesUr) {
          await prisma.programBookMapping.update({
            where: { id: bookMapping.id },
            data: { objectivesUr: "تفصیلی نصابی خاکہ — ریلیز ۳۔" },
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

        // assessment-structure note appended once per mapping (marker: ریلیز-۳)
        if (
          mapping.assessmentRequirementsUr &&
          !mapping.assessmentRequirementsUr.includes("ریلیز-۳")
        ) {
          await prisma.programSubjectMapping.update({
            where: { id: mapping.id },
            data: {
              assessmentRequirementsUr: `${mapping.assessmentRequirementsUr} ${KAFIYA_ASSESSMENT_PLAN_UR}`,
            },
          });
        } else if (!mapping.assessmentRequirementsUr) {
          await prisma.programSubjectMapping.update({
            where: { id: mapping.id },
            data: { assessmentRequirementsUr: KAFIYA_ASSESSMENT_PLAN_UR },
          });
        }
      }
    }
  }
  const unresolved: string[] = [];
  for (const k of expectedKeys) if (!resolvedKeys.has(k)) unresolved.push(k);
  if (unresolved.length > 0) {
    throw new Error(`coverage keys that did not resolve to a programme mapping: ${unresolved.join(", ")}`);
  }
  console.log(`   coverage rows upserted: ${coverageRows}; all ${expectedKeys.size} mapping keys resolved`);

  /* ---------- 4. CurriculumVersion (DRAFT until lessons are produced) ---------- */
  console.log("4) CurriculumVersion — ریلیز-۳: الکافیہ تفصیلی نصاب (DRAFT)");
  const notesUr =
    "ریلیز-۳ کا کورس: الکافیہ — تصدیق شدہ کتابی ساخت (مکتبۃ الآداب ایڈیشن ۲۰۱۰ء کے ۱۰۲ صفحہ وار متن عناوین، ص ۱۱–۵۶) کو ۱۲ تدریسی ابواب، ۶ ماڈیول اور ۶۱ منصوبہ اسباق پر مرتب کیا گیا؛ متن کی اپنی ترتیب (مرفوعات → منصوبات → مجرورات → مبنی → تقسیماتِ اسم → افعال → حروف) محفوظ رکھی گئی۔ ذرائع: محقق ایڈیشن کی فہرستِ عناوین + مکمل متن (usul.ai رسمی API) + بلال اکیڈمی کا ۱۳۸ دروس کا مکمل سلسلہ + وفاق طرزِ تنصیب (درجہ ثالثہ) + شائع شدہ اردو شروح۔ نصابی خاکہ تشکیل شدہ، اسباق کی تیاری زیرِ انتظار — اسی لیے یہ نسخہ DRAFT ہے؛ اسباق مکمل و جائزہ شدہ ہونے تک کسی حصے کو مکمل نہیں سمجھا جائے گا۔";
  for (const [slug, fam] of Object.entries(FAMILY)) {
    const program = await prisma.curriculumProgram.findFirst({
      where: { familyKey: fam.familyKey, variantKey: fam.variantKey, deletedAt: null },
    });
    if (!program) throw new Error(`programme missing: ${slug}`);
    await prisma.curriculumVersion.upsert({
      where: {
        programId_versionLabel: {
          programId: program.id,
          versionLabel: "ریلیز-۳: الکافیہ تفصیلی نصاب",
        },
      },
      update: { status: "DRAFT", notesUr },
      create: {
        programId: program.id,
        versionLabel: "ریلیز-۳: الکافیہ تفصیلی نصاب",
        status: "DRAFT",
        notesUr,
      },
    });
  }

  /* ---------- summary ---------- */
  const lessonsTotal = await prisma.lesson.count({ where: { bookId: kafiya.id } });
  const mappedTotal = await prisma.mappedChapter.count();
  const modulesTotal = await prisma.module.count();
  console.log(
    `\nsummary: kafiyaLessons=${lessonsTotal} (all DRAFT) modules=${modulesTotal} mappedChapters=${mappedTotal}`,
  );
  console.log("Release 3 (al-Kafiya) syllabus population complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
