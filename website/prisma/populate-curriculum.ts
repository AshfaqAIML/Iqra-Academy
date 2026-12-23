/**
 * Curriculum population (Prompt 5 — four independent Dars-e-Nizami programmes).
 *
 * Populates the FULL year-by-year structures from prisma/curriculum/*:
 *   - programme comparison fields (entry, depth, completion)
 *   - year fields (objectives, revision units, exam structure, hours, completion)
 *   - subject mappings (objectives, learning hours, assessment)
 *   - prerequisite mappings (earlier mapping of the same programme)
 *   - prescribed book mappings with study scope (only real catalog books)
 *   - CurriculumVersion + CurriculumAuthority source records (Academy-designed
 *     for A/B/C; Ashrafia recorded as RESEARCHING for D — never fabricated)
 *
 * Idempotent: safe to re-run. Books/authors/subjects must already exist
 * (prisma/populate-catalog.ts runs first).
 *
 * Run: npx tsx prisma/populate-curriculum.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { CURRICULA } from "./curriculum";
import type { YearSpec, SubjectSpec } from "./curriculum/types";
import { PROGRAMMES } from "../src/data/programmes";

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
  const admin = await prisma.user.findFirst({
    where: { roles: { some: { role: { key: "SUPER_ADMIN" } } } },
  });
  if (!admin) throw new Error("Run prisma/seed.ts first (no SUPER_ADMIN user).");

  // ---------- Ashrafia institution record (Prompt 5 §Validation) ----------
  console.log("1) Institution + source records");
  const ashrafia = await prisma.institution.upsert({
    where: { nameEn_instType: { nameEn: "Al-Jamiatul Ashrafia", instType: "MADRASA" } },
    update: {
      sourceUrl: "https://aljamiatulashrafia.in/syllabus.php?lang=EN",
      notesUr:
        "سرکاری summary سے تصدیق: پندرہ سالہ مرحلے اطفال (۱)، ابتدائی/Primary (۵)، ثانوی (۵)، عالمیت (۲)، فضیلت (۲) ہیں؛ Primary classes کے لیے بارہ subject areas درج ہیں۔ summary میں Nursery یا Primary کے ہر سال کی مکمل کتاب/edition timetable نہیں۔ منسلک ۱۴۳۷ھ–۱۴۳۸ھ تفصیلی chart میں پہلی category اعدادیہ ہے، مگر اسے Nursery یا Year 2 کے ساتھ قطعی map نہیں کیا گیا۔ D-15 کا yearwise subject/book/hour allocation Academy-designed اور review کے لیے pending ہے؛ اسے ادارے سے منسوب نہ کیا جائے۔",
    },
    create: {
      nameUr: "الجامعۃ الاشرفیہ (مبارک پور)",
      nameEn: "Al-Jamiatul Ashrafia",
      instType: "MADRASA",
      sourceUrl: "https://aljamiatulashrafia.in/syllabus.php?lang=EN",
      notesUr:
        "سرکاری summary سے تصدیق: پندرہ سالہ مرحلے اطفال (۱)، ابتدائی/Primary (۵)، ثانوی (۵)، عالمیت (۲)، فضیلت (۲) ہیں؛ Primary classes کے لیے بارہ subject areas درج ہیں۔ summary میں Nursery یا Primary کے ہر سال کی مکمل کتاب/edition timetable نہیں۔ منسلک ۱۴۳۷ھ–۱۴۳۸ھ تفصیلی chart میں پہلی category اعدادیہ ہے، مگر اسے Nursery یا Year 2 کے ساتھ قطعی map نہیں کیا گیا۔ D-15 کا yearwise subject/book/hour allocation Academy-designed اور review کے لیے pending ہے؛ اسے ادارے سے منسوب نہ کیا جائے۔",
    },
  });

  // ---------- Programmes ----------
  console.log("2) Programmes: comparison fields, years, mappings, prereqs, books, versions");
  const subjects = await prisma.subject.findMany({ where: { deletedAt: null } });
  const subjectBySlug = new Map(subjects.map((s) => [s.slug, s]));
  const books = await prisma.book.findMany({ where: { deletedAt: null }, select: { id: true, slug: true } });
  const bookBySlug = new Map(books.map((b) => [b.slug, b.id]));

  let mappingCount = 0;
  let bookMappingCount = 0;
  let prereqCount = 0;

  for (const spec of Object.values(CURRICULA)) {
    const fam = FAMILY[spec.slug];
    if (!fam) throw new Error(`unknown programme slug: ${spec.slug}`);
    const program = await prisma.curriculumProgram.findFirst({
      where: { familyKey: fam.familyKey, variantKey: fam.variantKey, deletedAt: null },
    });
    if (!program) throw new Error(`programme row missing for ${spec.slug} — run populate-catalog.ts first`);

    // comparison fields (Prompt 5 §Curriculum comparison)
    await prisma.curriculumProgram.update({
      where: { id: program.id },
      data: {
        entryRequirementsUr: spec.entryRequirementsUr,
        depthOfStudyUr: spec.depthOfStudyUr,
        completionRequirementsUr: spec.completionRequirementsUr,
      },
    });

    // ---- CurriculumVersion (planning version v1 — structure proposed,
    //      reviewed by the workflow; the ACTIVE planning version) ----
    const version = await prisma.curriculumVersion.upsert({
      where: { programId_versionLabel: { programId: program.id, versionLabel: "نصابی-خاکہ-1" } },
      update: { status: "ACTIVE", publishedAt: new Date() },
      create: {
        programId: program.id,
        versionLabel: "نصابی-خاکہ-1",
        status: "ACTIVE",
        publishedAt: new Date(),
        notesUr: "سال بہ سال مجوزہ خاکہ — مقاصد، مضامین، کتابیں، اوقات، امتحانات اور تکمیلی معیار کے ساتھ۔ مکمل باقاعدہ جائزے کے بعد حتمی درجہ ملے گا۔",
      },
    });

    // ---- CurriculumAuthority source record ----
    const existingAuthority = await prisma.curriculumAuthority.findFirst({
      where: { versions: { some: { id: version.id } } },
    });
    if (!existingAuthority) {
      await prisma.curriculumAuthority.create({
        data:
          spec.slug === "fifteen-year"
            ? {
                authorityType: "ACADEMY_DESIGNED",
                evidenceUr:
                  "مجوزہ اکیڈمی نقشہ۔ الجامعۃ الاشرفیہ کے سرکاری خلاصے سے پندرہ سالہ stages اور Primary کے بارہ subject areas کی تصدیق ہوتی ہے؛ ہر سال کی کتاب/edition allocation summary میں نہیں۔ Year 2 کا بارہ مضامین پر مشتمل map Academy-designed ہے، اسے اشرفیہ کا prescribed Year 2 نہیں کہا جا رہا۔",
                sourceUrl: "https://aljamiatulashrafia.in/syllabus.php?lang=EN",
                sourcePublicationUr: "Al-Jamiatul Ashrafia — Syllabus (سرکاری ویب صفحہ)",
                sourceAcademicYear: "2026",
                verificationStatus: "RESEARCHING",
                versions: { connect: { id: version.id } },
              }
            : {
                authorityType: "ACADEMY_DESIGNED",
                evidenceUr:
                  "روایتی درسِ نظامی کے عمومی ڈھانچے اور تصدیق شدہ کلاسیکی کتابوں کی فہرست پر مبنی اکیڈمی کا مجوزہ نقشہ — کسی ادارے کے باقاعدہ نصاب کا دعویٰ نہیں۔",
                verificationStatus: "PENDING",
                versions: { connect: { id: version.id } },
              },
      });
    }
    void ashrafia;

    // ---- Years ----
    const years = await prisma.academicYear.findMany({
      where: { programId: program.id },
      orderBy: { yearNumber: "asc" },
    });
    if (years.length !== spec.years.length) {
      throw new Error(
        `${spec.slug}: DB has ${years.length} years, spec has ${spec.years.length} — run populate-catalog.ts first`,
      );
    }

    // mappingId by (yearNumber, subjectSlug) for prerequisite linking
    const mappingId = new Map<string, string>();
    // years completed so far per subject (for prereq resolution)
    const yearIndexOf = new Map<string, number>(); // subjectSlug -> latest year processed

    for (let i = 0; i < years.length; i++) {
      const yearRow = years[i];
      const yearSpec: YearSpec = spec.years[i];

      await prisma.academicYear.update({
        where: { id: yearRow.id },
        data: {
          objectivesUr: yearSpec.objectivesUr,
          revisionUnitsUr: yearSpec.revisionUnitsUr,
          examinationsUr: yearSpec.examinationsUr,
          completionCriteriaUr: yearSpec.completionCriteriaUr,
          totalLearningHours: yearSpec.totalLearningHours,
        },
      });

      // The published outline subjects must appear first, in the same order;
      // spec may ADD subjects (deliberate enrichment) but never drop or
      // reorder the outlined ones.
      const m1 = PROGRAMMES.find((p) => p.slug === spec.slug)?.years[i];
      if (m1) {
        const specSlugs = yearSpec.subjects.map((s) => s.slug);
        for (let k = 0; k < m1.subjectSlugs.length; k++) {
          if (specSlugs[k] !== m1.subjectSlugs[k]) {
            throw new Error(
              `${spec.slug} year ${i + 1}: outlined subject order broken — expected ${m1.subjectSlugs[k]} at position ${k + 1}, found ${specSlugs[k] ?? "(none)"}`,
            );
          }
        }
        if (specSlugs.length > m1.subjectSlugs.length) {
          console.log(
            `   note: ${spec.slug} year ${i + 1} adds ${specSlugs.length - m1.subjectSlugs.length} subject(s): ${specSlugs.slice(m1.subjectSlugs.length).join(", ")}`,
          );
        }
      }

      for (let j = 0; j < yearSpec.subjects.length; j++) {
        const subjectSpec: SubjectSpec = yearSpec.subjects[j];
        const subject = subjectBySlug.get(subjectSpec.slug);
        if (!subject) throw new Error(`unknown subject: ${subjectSpec.slug}`);

        const mapping = await prisma.programSubjectMapping.upsert({
          where: {
            academicYearId_subjectId: { academicYearId: yearRow.id, subjectId: subject.id },
          },
          update: {
            objectivesUr: subjectSpec.objectivesUr,
            learningHours: subjectSpec.hours,
            assessmentRequirementsUr: subjectSpec.assessmentUr,
            sortOrder: j,
          },
          create: {
            academicYearId: yearRow.id,
            subjectId: subject.id,
            objectivesUr: subjectSpec.objectivesUr,
            learningHours: subjectSpec.hours,
            assessmentRequirementsUr: subjectSpec.assessmentUr,
            sortOrder: j,
          },
        });
        mappingId.set(`${i + 1}|${subjectSpec.slug}`, mapping.id);
        mappingCount++;

        // prescribed books with study scope (only real catalog books)
        for (let k = 0; k < (subjectSpec.books?.length ?? 0); k++) {
          const bookSpec = subjectSpec.books![k];
          const bookId = bookBySlug.get(bookSpec.slug);
          if (!bookId) throw new Error(`unknown book: ${bookSpec.slug}`);
          await prisma.programBookMapping.upsert({
            where: { subjectMappingId_bookId: { subjectMappingId: mapping.id, bookId } },
            update: { objectivesUr: bookSpec.scopeUr, orderIndex: k, isPrimary: k === 0 },
            create: {
              subjectMappingId: mapping.id,
              bookId,
              objectivesUr: bookSpec.scopeUr,
              orderIndex: k,
              isPrimary: k === 0,
            },
          });
          bookMappingCount++;
        }
      }

      // prerequisites — only after all mappings of this year exist
      for (let j = 0; j < yearSpec.subjects.length; j++) {
        const subjectSpec = yearSpec.subjects[j];
        for (const prereqSlug of subjectSpec.prereqs ?? []) {
          const prereqYear = yearIndexOf.get(prereqSlug);
          const mappingIdThis = mappingId.get(`${i + 1}|${subjectSpec.slug}`);
          let prereqMappingId: string | undefined;
          if (prereqYear !== undefined) {
            prereqMappingId = mappingId.get(`${prereqYear}|${prereqSlug}`);
          }
          if (!prereqMappingId) {
            // same-year earlier-order prerequisite
            const sameYear = yearSpec.subjects.findIndex((s) => s.slug === prereqSlug);
            if (sameYear >= 0 && sameYear < j) {
              prereqMappingId = mappingId.get(`${i + 1}|${prereqSlug}`);
            }
          }
          if (!prereqMappingId || !mappingIdThis) {
            throw new Error(
              `${spec.slug} year ${i + 1}: prerequisite ${prereqSlug} for ${subjectSpec.slug} does not resolve to an earlier mapping`,
            );
          }
          const exists = await prisma.prerequisite.findFirst({
            where: { mappingId: mappingIdThis, prerequisiteMappingId: prereqMappingId },
          });
          if (!exists) {
            await prisma.prerequisite.create({
              data: { mappingId: mappingIdThis, prerequisiteMappingId: prereqMappingId, type: "SUBJECT" },
            });
            prereqCount++;
          }
        }
      }

      // mark subjects present this year (after prereq resolution)
      for (const s of yearSpec.subjects) yearIndexOf.set(s.slug, i + 1);
    }
  }

  console.log(
    `   mappings=${mappingCount} bookMappings=${bookMappingCount} prerequisites=${prereqCount}`,
  );
  console.log(
    `   versions=${await prisma.curriculumVersion.count({ where: { status: "ACTIVE" } })} authorities=${await prisma.curriculumAuthority.count()}`,
  );
  console.log("Curriculum population complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
