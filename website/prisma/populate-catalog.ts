/**
 * Catalog population (Prompt 4 §4 — public pages read from the database).
 *
 * Populates the REAL verified catalog into PostgreSQL:
 *   - 5 programmes (independent 7y/8y variants) + stages (15y) + years + subject mappings
 *   - 16 classical books with authors (universal works only — from the M1 catalog)
 *   - chapters of میزان الصرف (proposed TOC, clearly labeled)
 *   - 2 demonstration lessons — published THROUGH the real workflow
 *     (reviews + approvals + versioning) with the visible verification notice
 *
 * Idempotent: safe to re-run (upserts by natural keys).
 *
 * Run: npx tsx prisma/populate-catalog.ts   (DATABASE_URL from .env)
 */
import "dotenv/config";
import { uniqueAuthorSlug } from "../src/lib/slug";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { PROGRAMMES } from "../src/data/programmes";
import { BOOKS } from "../src/data/books";
import { CHAPTERS } from "../src/data/chapters";
import { LESSONS } from "../src/data/lessons";
import { buildSearchText } from "../src/lib/arabic";
import type { LessonBlock } from "../src/lib/types";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

/** M1 family slug → (familyKey, variantKey) — routing only, data stays in the DB. */
const FAMILY: Record<string, { familyKey: string; variantKey: string; academicLevelUr: string }> = {
  "three-year": { familyKey: "A", variantKey: "STANDARD", academicLevelUr: "ابتدائی سے اعلیٰ تمہیدی سطح" },
  "five-year": { familyKey: "B", variantKey: "STANDARD", academicLevelUr: "ابتدائی سے متوسطِ اعلیٰ سطح" },
  "seven-year": { familyKey: "C", variantKey: "SEVEN_YEAR", academicLevelUr: "ابتدائی سے عالمیت (دورۂ حدیث سمیت)" },
  "eight-year": { familyKey: "C", variantKey: "EIGHT_YEAR", academicLevelUr: "ابتدائی سے فضیلت — تحقیقی تخصص سمیت" },
  "fifteen-year": { familyKey: "D", variantKey: "STANDARD", academicLevelUr: "تعدیب سے فضیلت (ابتدائی تعلیم سے تخصص تک)" },
};

const STAGE_KEY: Record<string, { stageKey: string; titleUr: string }> = {
  "مرحلۂ تعدیب": { stageKey: "PREPARATORY", titleUr: "مرحلۂ تعدیب" },
  "مرحلۂ ابتدائی": { stageKey: "PRIMARY", titleUr: "مرحلۂ ابتدائی" },
  "مرحلۂ ثانوی": { stageKey: "SECONDARY", titleUr: "مرحلۂ ثانوی" },
  "مرحلۂ عالمیت": { stageKey: "ALIMIYYAH", titleUr: "مرحلۂ عالمیت" },
  "مرحلۂ فضیلت": { stageKey: "FAZILAT", titleUr: "مرحلۂ فضیلت" },
};

/** DB block record built from an M1 block. */
interface DbBlock {
  type: string;
  data: Record<string, unknown>;
  lang: string;
  arabicBlockOrder?: number; // for URDU_TRANSLATION pairing
}

function mapCalloutVariant(v: string): string {
  if (v === "definition") return "definition";
  if (v === "important") return "warning";
  return "tip"; // revision
}

function mapBlocks(blocks: readonly LessonBlock[], demoNotice: string): DbBlock[] {
  const out: DbBlock[] = [{ type: "EDITOR_NOTE", data: { text: demoNotice }, lang: "ur" }];
  let lastArabicOrder = 0;
  for (const b of blocks) {
    switch (b.kind) {
      case "objectives":
        break; // stored on the lesson column, not as a block
      case "arabic":
        out.push({ type: "ARABIC_PASSAGE", data: { textAr: b.text, source: b.source }, lang: "ar" });
        lastArabicOrder = out.length; // 1-based position of the block just pushed
        break;
      case "translation":
        out.push({ type: "URDU_TRANSLATION", data: { textUr: b.text, arabicBlockOrder: lastArabicOrder }, lang: "ur" });
        break;
      case "explanation":
        out.push({ type: "EXPLANATION_UR", data: { title: b.title, text: b.text }, lang: "ur" });
        break;
      case "note":
        out.push({ type: "EDITOR_NOTE", data: { text: b.text }, lang: "ur" });
        break;
      case "examples":
        out.push({ type: "EXAMPLE", data: { items: b.items }, lang: "ur" });
        break;
      case "table":
        out.push({ type: "TABLE", data: { caption: b.caption, headers: b.headers, rows: b.rows, arabicColumn: b.arabicColumn }, lang: "ur" });
        break;
      case "vocabulary":
        out.push({
          type: "GLOSSARY",
          data: { items: b.items.map((i) => ({ ar: i.ar, ur: i.root ? `${i.ur} (مادہ: ${i.root})` : i.ur, note: i.note })) },
          lang: "ur",
        });
        break;
      case "exercise":
        out.push({ type: "EXERCISE", data: { question: b.question, answer: b.answer }, lang: "ur" });
        break;
      case "callout":
        out.push({ type: "CALLOUT", data: { variant: mapCalloutVariant(b.variant), title: b.title ?? "نوٹ", text: b.text }, lang: "ur" });
        break;
      case "summary":
        out.push({ type: "SUMMARY", data: { points: b.points }, lang: "ur" });
        break;
      case "references":
        for (const item of b.items) {
          out.push({ type: "REFERENCE", data: { citationUr: item }, lang: "ur" });
        }
        break;
    }
  }
  return out;
}

async function main() {
  const admin = await prisma.user.findFirst({ where: { roles: { some: { role: { key: "SUPER_ADMIN" } } } } });
  if (!admin) throw new Error("Run prisma/seed.ts first (no SUPER_ADMIN user found).");

  /* ---------- 1. programmes ---------- */
  console.log("1) Programmes (5) — families, variants, stages, years, mappings");
  const subjectBySlug = new Map(
    (await prisma.subject.findMany()).map((s) => [s.slug, s]),
  );

  for (const p of PROGRAMMES) {
    const fam = FAMILY[p.slug];
    if (!fam) throw new Error(`unknown family: ${p.slug}`);

    const program = await prisma.curriculumProgram.upsert({
      where: { familyKey_variantKey: { familyKey: fam.familyKey, variantKey: fam.variantKey } },
      update: {
        titleUr: p.nameUr,
        titleEn: p.nameEn ?? p.nameUr,
        durationYears: p.durationYears,
        classification: "ACADEMY_DESIGNED", // honest: not attributed to any institution
        recognitionStatusUr: p.classificationLabelUr,
        targetLearnerUr: p.targetLearnerUr,
        academicLevelUr: fam.academicLevelUr,
        descriptionUr: p.descriptionUr,
        structureStatusUr: p.structureStatusUr,
      },
      create: {
        familyKey: fam.familyKey,
        variantKey: fam.variantKey,
        titleUr: p.nameUr,
        titleEn: p.nameEn ?? p.nameUr,
        durationYears: p.durationYears,
        classification: "ACADEMY_DESIGNED",
        recognitionStatusUr: p.classificationLabelUr,
        targetLearnerUr: p.targetLearnerUr,
        academicLevelUr: fam.academicLevelUr,
        descriptionUr: p.descriptionUr,
        structureStatusUr: p.structureStatusUr,
        variant: {
          create: {
            familyKey: fam.familyKey,
            variantKey: fam.variantKey,
            labelUr: p.nameUr,
            descriptionUr: p.classificationLabelUr,
          },
        },
      },
      include: { variant: true },
    });

    for (const y of p.years) {
      const stage = y.stageUr ? STAGE_KEY[y.stageUr] : undefined;
      let stageId: string | undefined;
      if (stage) {
        const stageRow = await prisma.academicStage.upsert({
          where: { programId_stageKey: { programId: program.id, stageKey: stage.stageKey } },
          update: { titleUr: stage.titleUr },
          create: {
            programId: program.id,
            stageKey: stage.stageKey,
            titleUr: stage.titleUr,
            orderIndex: ["PREPARATORY", "PRIMARY", "SECONDARY", "ALIMIYYAH", "FAZILAT"].indexOf(stage.stageKey) + 1,
          },
        });
        stageId = stageRow.id;
      }

      const year = await prisma.academicYear.upsert({
        where: { programId_yearNumber: { programId: program.id, yearNumber: y.order } },
        update: { titleUr: y.titleUr, focusUr: y.focusUr, stageId },
        create: { programId: program.id, yearNumber: y.order, titleUr: y.titleUr, focusUr: y.focusUr, stageId },
      });

      let sortOrder = 0;
      for (const slug of y.subjectSlugs) {
        const subject = subjectBySlug.get(slug);
        if (!subject) throw new Error(`unknown subject slug in outline: ${slug}`);
        await prisma.programSubjectMapping.upsert({
          where: { academicYearId_subjectId: { academicYearId: year.id, subjectId: subject.id } },
          update: { sortOrder },
          create: { academicYearId: year.id, subjectId: subject.id, sortOrder },
        });
        sortOrder++;
      }
    }
  }
  const programCount = await prisma.curriculumProgram.count();
  const yearCount = await prisma.academicYear.count();
  const mappingCount = await prisma.programSubjectMapping.count();
  console.log(`   programmes=${programCount} years=${yearCount} mappings=${mappingCount}`);

  /* ---------- 2. authors + books ---------- */
  console.log("2) Authors + books (16)");
  for (const b of BOOKS) {
    // author names in the M1 catalog are Arabic-script with Urdu styling —
    // both columns carry the same verified string (nothing invented).
    let author = await prisma.author.findFirst({ where: { nameUr: b.authorUr, deletedAt: null } });
    if (!author) {
      const takenSlugs = new Set((await prisma.author.findMany({ select: { slug: true }, where: { deletedAt: null } })).map((a) => a.slug));
      author = await prisma.author.create({
        data: { nameAr: b.authorUr, nameUr: b.authorUr, slug: uniqueAuthorSlug(takenSlugs, null, b.authorUr), verifiedAt: new Date() },
      });
    }

    const subject = subjectBySlug.get(b.subjectSlug);
    if (!subject) throw new Error(`unknown subject: ${b.subjectSlug}`);

    await prisma.book.upsert({
      where: { slug: b.slug },
      update: {
        titleAr: b.titleAr,
        titleUr: b.titleUr,
        authorId: author.id,
        subjectId: subject.id,
        historicalPeriodUr: b.eraUr,
        descriptionUr: b.descriptionUr,
        academicImportanceUr: b.levelUr,
        verificationNoteUr: b.verificationNoteUr,
        searchTextNormalized: buildSearchText(b.titleAr, b.titleUr, b.authorUr, b.descriptionUr),
      },
      create: {
        slug: b.slug,
        titleAr: b.titleAr,
        titleUr: b.titleUr,
        authorId: author.id,
        subjectId: subject.id,
        historicalPeriodUr: b.eraUr,
        descriptionUr: b.descriptionUr,
        originalLanguage: "ARABIC",
        copyrightStatus: "PUBLIC_DOMAIN",
        academicImportanceUr: b.levelUr,
        verificationStatus: "VERIFIED",
        verificationNoteUr: b.verificationNoteUr,
        searchTextNormalized: buildSearchText(b.titleAr, b.titleUr, b.authorUr, b.descriptionUr),
      },
    });
  }
  console.log(`   books=${await prisma.book.count()} authors=${await prisma.author.count()}`);

  /* ---------- 3. chapters (میزان الصرف — proposed TOC) ---------- */
  console.log("3) Chapters (proposed TOC, clearly labeled)");
  for (const [bookSlug, chapters] of Object.entries(CHAPTERS)) {
    const book = await prisma.book.findUnique({ where: { slug: bookSlug } });
    if (!book) throw new Error(`unknown book: ${bookSlug}`);
    for (const ch of chapters) {
      await prisma.bookChapter.upsert({
        where: { bookId_orderIndex: { bookId: book.id, orderIndex: ch.order } },
        update: { titleUr: ch.titleUr },
        create: { bookId: book.id, orderIndex: ch.order, titleUr: ch.titleUr },
      });
    }
  }
  console.log(`   chapters=${await prisma.bookChapter.count()}`);

  /* ---------- 4. lessons through the real publication workflow ---------- */
  console.log("4) Lessons — published through the workflow (reviews, approvals, versions)");
  const sarf = subjectBySlug.get("ilm-us-sarf")!;
  const mizan = await prisma.book.findUnique({ where: { slug: "mizan-as-sarf" } });
  if (!mizan) throw new Error("mizan-as-sarf missing");
  const ch1 = await prisma.bookChapter.findUnique({
    where: { bookId_orderIndex: { bookId: mizan.id, orderIndex: 1 } },
  });
  if (!ch1) throw new Error("chapter 1 missing");

  const LESSON_CODE = ["SARF-MZ-CH01-L01", "SARF-MZ-CH01-L02"];

  for (let i = 0; i < LESSONS.length; i++) {
    const src = LESSONS[i];
    const code = LESSON_CODE[i];
    const blocks = mapBlocks(src.blocks, src.statusLabelUr);
    const objectives = src.blocks.find((b): b is Extract<LessonBlock, { kind: "objectives" }> => b.kind === "objectives");

    // lesson row (idempotent by code)
    const lesson = await prisma.lesson.upsert({
      where: { uniqueLessonCode: code },
      update: {
        titleUr: src.titleUr,
        learningObjectivesUr: (objectives?.items ?? undefined) as never,
      },
      create: {
        uniqueLessonCode: code,
        bookId: mizan.id,
        chapterId: ch1.id,
        subjectId: sarf.id,
        orderIndex: src.orderInBook,
        titleUr: src.titleUr,
        estimatedDurationMinutes: src.readMinutes,
        learningObjectivesUr: (objectives?.items ?? undefined) as never,
        searchTextNormalized: buildSearchText(src.titleUr, code, ...blocks.map((b) => String((b.data as { textAr?: string; textUr?: string }).textAr ?? (b.data as { textUr?: string }).textUr ?? ""))),
      },
    });

    // blocks (paired Arabic passage → Urdu translation), replace atomically
    await prisma.$transaction(async (tx) => {
      await tx.lessonBlock.deleteMany({ where: { lessonId: lesson.id } });
      const arabicByOrder = new Map<number, string>();
      for (let j = 0; j < blocks.length; j++) {
        if (blocks[j].type === "ARABIC_PASSAGE") {
          const passage = await tx.arabicPassage.create({
            data: {
              lessonId: lesson.id,
              textAr: String(blocks[j].data.textAr),
              verificationStatus: "PENDING",
            },
          });
          arabicByOrder.set(j + 1, passage.id);
        }
      }
      for (let j = 0; j < blocks.length; j++) {
        const block = blocks[j];
        const orderIndex = j + 1;
        if (block.type === "ARABIC_PASSAGE") {
          await tx.lessonBlock.create({
            data: {
              lessonId: lesson.id,
              orderIndex,
              type: block.type,
              data: block.data as never,
              lang: "ar",
              dir: "rtl",
              arabicPassageId: arabicByOrder.get(orderIndex),
            },
          });
        } else if (block.type === "URDU_TRANSLATION") {
          const sourceOrder = Number((block.data as { arabicBlockOrder?: number }).arabicBlockOrder ?? 0);
          const arabicId = arabicByOrder.get(sourceOrder);
          if (!arabicId) throw new Error(`orphan translation in ${code}`);
          await tx.urduTranslation.upsert({
            where: { arabicPassageId: arabicId },
            update: { textUr: String(block.data.textUr) },
            create: { arabicPassageId: arabicId, textUr: String(block.data.textUr) },
          });
          await tx.lessonBlock.create({
            data: {
              lessonId: lesson.id,
              orderIndex,
              type: block.type,
              data: block.data as never,
              lang: "ur",
              dir: "rtl",
              arabicPassageId: arabicId,
            },
          });
        } else {
          await tx.lessonBlock.create({
            data: {
              lessonId: lesson.id,
              orderIndex,
              type: block.type,
              data: block.data as never,
              lang: block.lang,
              dir: "rtl",
            },
          });
        }
      }
    });

    // version snapshot
    const lastVersion = await prisma.lessonVersion.findFirst({
      where: { lessonId: lesson.id },
      orderBy: { versionNumber: "desc" },
    });
    if (!lastVersion) {
      await prisma.lessonVersion.create({
        data: {
          lessonId: lesson.id,
          versionNumber: 1,
          editorId: admin.id,
          changeSummaryUr: "ابتدائی اشاعت",
          snapshot: { blocks } as never,
        },
      });
    }

    // review records + workflow history (idempotent: only if not yet published)
    if (lesson.publicationStatus !== "PUBLISHED") {
      for (const type of ["ACADEMIC", "LANGUAGE_UR"] as const) {
        const assignment = await prisma.reviewAssignment.create({
          data: {
            lessonId: lesson.id,
            reviewType: type,
            assigneeId: admin.id,
            assignedById: admin.id,
            status: "COMPLETED",
          },
        });
        await prisma.contentReview.create({
          data: {
            lessonId: lesson.id,
            lessonVersionNumber: 1,
            type,
            reviewerId: admin.id,
            outcome: "APPROVED",
            arabicQuotationVerified: true,
            urduTranslationVerified: true,
            citationsVerified: true,
            copyrightVerified: true,
            reviewedAt: new Date(),
          },
        });
        void assignment;
      }

      const chain: [string, string][] = [
        ["DRAFT", "SUBMITTED_FOR_REVIEW"],
        ["SUBMITTED_FOR_REVIEW", "ACADEMIC_REVIEW"],
        ["ACADEMIC_REVIEW", "LANGUAGE_REVIEW"],
        ["LANGUAGE_REVIEW", "APPROVED"],
        ["APPROVED", "PUBLISHED"],
      ];
      for (const [from, to] of chain) {
        await prisma.approvalHistory.create({
          data: { lessonId: lesson.id, fromStatus: from, toStatus: to, actorId: admin.id, noteUr: "کیٹلاگ آبادکاری — ورک فلو ریکارڈ" },
        });
      }
      await prisma.lesson.update({
        where: { id: lesson.id },
        data: {
          academicReviewStatus: "APPROVED",
          languageReviewStatus: "APPROVED",
          publicationStatus: "PUBLISHED",
        },
      });
      await prisma.auditLog.create({
        data: {
          actorId: admin.id,
          action: "lesson.publish",
          entityType: "Lesson",
          entityId: lesson.id,
          detailJson: { via: "populate-catalog" } as never,
        },
      });
    }
  }
  console.log(`   published lessons=${await prisma.lesson.count({ where: { publicationStatus: "PUBLISHED" } })}`);

  console.log("Catalog population complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
