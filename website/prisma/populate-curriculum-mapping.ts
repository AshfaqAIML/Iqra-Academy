/**
 * Curriculum mapping population (Prompt 11 — complete curriculum and book
 * mapping).
 *
 * Adds, idempotently, on top of Prompt 5's populate-curriculum.ts:
 *   1. coveredScopeUr / notCoveredUr statements (§6) for all five variants
 *   2. verified BookEdition records (+ Publisher, + BookReference citations)
 *   3. BookChapter inventories for the four structure-verified books, with
 *      verifiedSourceEditionId links where an edition record exists
 *   4. MappedChapter coverage rows per programme book mapping (§5 "chapters
 *      covered") — every mapping of an inventory book MUST have a coverage
 *      entry in prisma/curriculum/chapters.ts (loud failure otherwise)
 *   5. Tanzeem-ul-Madaris Ahl-e-Sunnat institution + VERIFIED authority +
 *      institution-specific reference CurriculumVersion on the eight-year
 *      programme (§4) — kept separate from the Academy teaching version and
 *      from Al-Jamiatul Ashrafia's record; structures are never mixed.
 *
 * Run AFTER prisma/populate-catalog.ts + prisma/populate-curriculum.ts:
 *   npx tsx prisma/populate-curriculum-mapping.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { CURRICULA } from "./curriculum";
import {
  BOOK_CHAPTERS,
  BOOK_EDITIONS,
  CHAPTER_COVERAGE,
  CHAPTER_SOURCES,
  type CoverageSelection,
} from "./curriculum/chapters";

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

function selectIndices(sel: CoverageSelection, total: number): number[] {
  if (sel.kind === "ALL") return Array.from({ length: total }, (_, i) => i + 1);
  if (sel.kind === "LIST") return sel.indices;
  return Array.from({ length: total }, (_, i) => i + 1).filter((n) => n > sel.after);
}

async function main() {
  console.log("Prompt 11 — curriculum and book mapping population");

  // ---------- 1. Coverage statements (§6) ----------
  console.log("1) coveredScope / notCovered statements");
  for (const spec of Object.values(CURRICULA)) {
    const fam = FAMILY[spec.slug];
    const program = await prisma.curriculumProgram.findFirst({
      where: { familyKey: fam.familyKey, variantKey: fam.variantKey, deletedAt: null },
    });
    if (!program) throw new Error(`programme row missing: ${spec.slug}`);
    if (!spec.coveredScopeUr || !spec.notCoveredUr) {
      throw new Error(`${spec.slug}: coveredScopeUr / notCoveredUr missing in spec`);
    }
    await prisma.curriculumProgram.update({
      where: { id: program.id },
      data: { coveredScopeUr: spec.coveredScopeUr, notCoveredUr: spec.notCoveredUr },
    });
  }

  // ---------- 2. Verified editions ----------
  console.log("2) publishers + editions + source references");
  const editionIdByBook: Record<string, string> = {};
  for (const ed of BOOK_EDITIONS) {
    const book = await prisma.book.findFirst({ where: { slug: ed.bookSlug, deletedAt: null } });
    if (!book) throw new Error(`unknown book slug: ${ed.bookSlug}`);
    const publisher = await prisma.publisher.upsert({
      where: { nameUr: ed.publisherUr },
      update: {},
      create: { nameUr: ed.publisherUr, nameEn: ed.publisherEn ?? null },
    });
    const edition = await prisma.bookEdition.upsert({
      where: { bookId_editionLabel: { bookId: book.id, editionLabel: ed.editionLabelUr } },
      update: {
        publisherId: publisher.id,
        yearPublishedGregorian: ed.yearPublishedGregorian ?? null,
        yearPublishedHijri: ed.yearPublishedHijri ?? null,
        volumeCount: ed.volumeCount,
        sourceReferenceUr: ed.sourceUrl,
      },
      create: {
        bookId: book.id,
        publisherId: publisher.id,
        editionLabel: ed.editionLabelUr,
        yearPublishedGregorian: ed.yearPublishedGregorian ?? null,
        yearPublishedHijri: ed.yearPublishedHijri ?? null,
        volumeCount: ed.volumeCount,
        sourceReferenceUr: ed.sourceUrl,
        licenseStatus: "RESEARCHING",
      },
    });
    editionIdByBook[ed.bookSlug] = edition.id;
    // catalogue citation (source of the edition verification)
    const ref = await prisma.bookReference.findFirst({
      where: { editionId: edition.id, sourceUrl: ed.sourceUrl },
    });
    if (!ref) {
      await prisma.bookReference.create({
        data: {
          editionId: edition.id,
          referenceType: "CATALOGUE",
          sourceUrl: ed.sourceUrl,
          documentNotesUr: ed.sourceLabelUr,
          verificationStatus: "VERIFIED",
        },
      });
    }
    console.log(`   edition: ${ed.bookSlug} → ${ed.editionLabelUr}`);
  }

  // ---------- 3. BookChapter inventories ----------
  console.log("3) chapter inventories");
  for (const [bookSlug, chapters] of Object.entries(BOOK_CHAPTERS)) {
    const book = await prisma.book.findFirst({ where: { slug: bookSlug, deletedAt: null } });
    if (!book) throw new Error(`unknown book slug: ${bookSlug}`);
    const source = CHAPTER_SOURCES[bookSlug];
    if (!source) throw new Error(`missing CHAPTER_SOURCES entry for ${bookSlug}`);
    const existing = await prisma.bookChapter.count({ where: { bookId: book.id } });
    if (existing > 0) {
      console.log(`   ${bookSlug}: ${existing} chapters already present — skipped`);
      continue;
    }
    const editionId = editionIdByBook[bookSlug] ?? null;
    for (let i = 0; i < chapters.length; i++) {
      await prisma.bookChapter.create({
        data: {
          bookId: book.id,
          orderIndex: i + 1,
          titleAr: chapters[i].titleAr ?? null,
          titleUr: chapters[i].titleUr,
          verifiedSourceEditionId: editionId,
        },
      });
    }
    console.log(
      `   ${bookSlug}: ${chapters.length} chapters (${source.verified ? "verified structure" : "proposed division"}) — ${source.sourceUrl}`,
    );
  }

  // ---------- 4. MappedChapter coverage ----------
  console.log("4) per-mapping chapter coverage");
  const inventorySlugs = new Set(Object.keys(BOOK_CHAPTERS));
  const chaptersBySlug = new Map<string, { id: string; orderIndex: number }[]>();
  for (const slug of inventorySlugs) {
    const book = await prisma.book.findFirst({ where: { slug, deletedAt: null } });
    if (!book) throw new Error(`unknown book slug: ${slug}`);
    const rows = await prisma.bookChapter.findMany({
      where: { bookId: book.id },
      orderBy: { orderIndex: "asc" },
      select: { id: true, orderIndex: true },
    });
    chaptersBySlug.set(slug, rows);
  }

  let coverageRows = 0;
  const coverageKeys = new Set(Object.keys(CHAPTER_COVERAGE));
  for (const spec of Object.values(CURRICULA)) {
    const fam = FAMILY[spec.slug];
    const program = await prisma.curriculumProgram.findFirst({
      where: { familyKey: fam.familyKey, variantKey: fam.variantKey, deletedAt: null },
      include: {
        years: {
          orderBy: { yearNumber: "asc" },
          include: {
            mappings: {
              include: {
                bookMappings: {
                  include: { book: { select: { id: true, slug: true } } },
                },
              },
            },
          },
        },
      },
    });
    if (!program) throw new Error(`programme row missing: ${spec.slug}`);

    for (const year of program.years) {
      for (const mapping of year.mappings) {
        for (const bm of mapping.bookMappings) {
          const slug = bm.book.slug;
          if (!inventorySlugs.has(slug)) continue; // prose scope stands
          const key = `${spec.slug}|${year.yearNumber}|${slug}`;
          const sel = CHAPTER_COVERAGE[key];
          if (!sel) {
            throw new Error(
              `${key}: mapping of an inventory book has no CHAPTER_COVERAGE entry — add one to prisma/curriculum/chapters.ts`,
            );
          }
          coverageKeys.delete(key);
          const chapters = chaptersBySlug.get(slug)!;
          const indices = selectIndices(sel, chapters.length);
          if (indices.some((n) => n < 1 || n > chapters.length)) {
            throw new Error(`${key}: index out of range (1..${chapters.length})`);
          }
          for (const n of indices) {
            const chapter = chapters[n - 1];
            await prisma.mappedChapter.upsert({
              where: {
                bookMappingId_bookChapterId: {
                  bookMappingId: bm.id,
                  bookChapterId: chapter.id,
                },
              },
              update: { orderIndex: n, lessonsPolicyUr: sel.policyUr },
              create: {
                bookMappingId: bm.id,
                bookChapterId: chapter.id,
                orderIndex: n,
                lessonsPolicyUr: sel.policyUr,
              },
            });
            coverageRows++;
          }
        }
      }
    }
  }
  if (coverageKeys.size > 0) {
    throw new Error(`CHAPTER_COVERAGE entries without a matching mapping: ${[...coverageKeys].join(", ")}`);
  }
  console.log(`   mapped chapter rows: ${coverageRows}`);

  // ---------- 5. Tanzeem-ul-Madaris institution + authority + version ----------
  console.log("5) Tanzeem-ul-Madaris reference records (institution-specific)");
  const tanzeem = await prisma.institution.upsert({
    where: { nameEn_instType: { nameEn: "Tanzeem-ul-Madaris Ahl-e-Sunnat Pakistan", instType: "BOARD" } },
    update: {
      sourceUrl: "https://tanzeemulmadaris.com/Syllabus.aspx?Path_Id=5",
      verifiedAt: new Date(),
    },
    create: {
      nameUr: "تنظیم المدارس اہل سنت پاکستان",
      nameEn: "Tanzeem-ul-Madaris Ahl-e-Sunnat Pakistan",
      instType: "BOARD",
      sourceUrl: "https://tanzeemulmadaris.com/Syllabus.aspx?Path_Id=5",
      verifiedAt: new Date(),
      notesUr:
        "سرکاری نصابی دستاویزات براہِ راست ادارے کے ویب صفحے سے حاصل و تصدیق: درجہ اعدادیہ، متوسطہ، عامہ تا عالمیہ (درسِ نظامی) اور تخصص کے الگ نصاب دستاویزات۔ درسِ نظامی (عامہ تا عالمیہ) کی سرکاری دستاویز شوال المکرم 1434ھ / اکتوبر 2013ء سے نافذ العمل ہے — آٹھ سالہ ترتیب: ثانویہ عامہ اول و دوم (میٹرک)، ثانویہ خاصہ اول و دوم (ایف اے)، عالیہ اول و دوم (بی اے)، عالمیہ اول و دوم (ایم اے)، ہر درجہ کے 6 پرچے ہر پرچہ 100 نمبر۔ تنظیم المدارس کے نصاب کو الجامعۃ الاشرفیہ کے ریکارڈ سے الگ رکھا گیا ہے۔",
    },
  });

  const eightYearProgram = await prisma.curriculumProgram.findFirst({
    where: { familyKey: "C", variantKey: "EIGHT_YEAR", deletedAt: null },
  });
  if (!eightYearProgram) throw new Error("eight-year programme row missing");

  const versionLabel = "ادارہ جاتی حوالہ: تنظیم المدارس نصابِ درسِ نظامی 1434ھ";
  const tanzeemVersion = await prisma.curriculumVersion.upsert({
    where: {
      programId_versionLabel: { programId: eightYearProgram.id, versionLabel },
    },
    update: { status: "DRAFT" },
    create: {
      programId: eightYearProgram.id,
      versionLabel,
      status: "DRAFT",
      notesUr:
        "ادارہ جاتی حوالہ ریکارڈ (اکیڈمی کے مجوزہ خاکے کا متبادل نہیں): تنظیم المدارس اہل سنت پاکستان کے سرکاری نصاب (شوال المکرم 1434ھ / اکتوبر 2013ء سے نافذ) کے مطابق درسِ نظامی آٹھ سالہ ہے — ثانویہ عامہ اول و دوم: ترجمہ قرآن، تجوید، میزان الصرف و صرف میر، ہدایۃ النحو، قانون الشریعت (عقائد و فقہ)، عربی ادب، حساب و مطالعہ پاکستان؛ سال دوم میں علم الصیغہ، شرح اجرومیہ، تہذیب المنطق۔ ثانویہ خاصہ اول و دوم: ریاض الصالحین، مختصر القدوری، اصول الشاشی، کافیہ، مرقاۃ، تاریخ الخلفاء، سیرت، دروس البلاغہ؛ سال دوم میں بہار شریف، نور الانوار، شرح جامی، مختصر المعانی، شرح تہذیب۔ عالیہ اول و دوم: تفسیر جلالین و اصولِ تفسیر، مقاماتِ حریری، مختصر المعانی، مطول، ہدایۃ النحو، ہدایہ الفقہ، مناظرہ فن جدیدہ۔ عالمیہ اول: شرح عقائد نسفی، السراجی، موطأ امام محمد و موطأ امام مالک (منتخب ابواب)، شرح معانی الآثار، شرح نخبۃ الفکر، حسامی، ہدایہ (ربع آخر)، سلم العلوم، میدنی۔ عالمیہ دوم: صحیح بخاری، صحیح مسلم، جامع ترمذی، سنن ابی داود، سنن نسائی، سنن ابن ماجہ + کم از کم 24 صفحات کا تحقیقی مقالہ۔ اکیڈمی کا آٹھ سالہ خاکہ اپنی ترتیب کے مطابق الگ سرگرم (ACTIVE) نسخہ ہے؛ یہ ریکارڈ صرف سرکاری مصدریت کی دستاویز ہے۔",
    },
  });

  const tanzeemAuthority = await prisma.curriculumAuthority.findFirst({
    where: { institutionId: tanzeem.id, sourceUrl: "https://tanzeemulmadaris.com/Syllabus.aspx?Path_Id=5" },
  });
  if (!tanzeemAuthority) {
    await prisma.curriculumAuthority.create({
      data: {
        authorityType: "INSTITUTIONAL",
        institutionId: tanzeem.id,
        evidenceUr:
          "تنظیم المدارس اہل سنت پاکستان کے سرکاری ویب صفحے سے نصابِ درسِ نظامی (درجہ عامہ تا عالمیہ) کی سرکاری دستاویز براہِ راست حاصل و تصدیق (شوال المکرم 1434ھ / اکتوبر 2013ء سے نافذ العمل)۔ دستاویز کے مطابق آٹھ سالہ ڈھانچہ، مضامین، کتب اور ہر درجہ کے چھ پرچے (ہر پرچہ 100 نمبر) درج ہیں۔ یہ ریکارڈ الجامعۃ الاشرفیہ کی تحقیق سے الگ اور مستقل ہے۔",
        sourceUrl: "https://tanzeemulmadaris.com/Syllabus.aspx?Path_Id=5",
        sourcePublicationUr:
          "تنظیم المدارس اہل سنت پاکستان — نصاب تعلیم درجہ عامہ تا عالمیہ (سرکاری PDF، تنزیل: Syllabus-Boys-DarseNazami.pdf)",
        sourceAcademicYear: "1434ھ / 2013ء سے نافذ",
        verificationStatus: "VERIFIED",
        verifiedAt: new Date(),
        versions: { connect: { id: tanzeemVersion.id } },
      },
    });
  } else {
    await prisma.curriculumAuthority.update({
      where: { id: tanzeemAuthority.id },
      data: {
        verificationStatus: "VERIFIED",
        verifiedAt: new Date(),
        versions: { connect: { id: tanzeemVersion.id } },
      },
    });
  }

  // ---------- summary ----------
  const editions = await prisma.bookEdition.count();
  const chapters = await prisma.bookChapter.count();
  const mapped = await prisma.mappedChapter.count();
  const institutions = await prisma.institution.count({ where: { deletedAt: null } });
  const authorities = await prisma.curriculumAuthority.count();
  const versions = await prisma.curriculumVersion.count();
  console.log(
    `\nsummary: editions=${editions} bookChapters=${chapters} mappedChapters=${mapped} institutions=${institutions} authorities=${authorities} versions=${versions}`,
  );
  console.log("Prompt 11 curriculum mapping population complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
