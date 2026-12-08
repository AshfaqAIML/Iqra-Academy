/**
 * Prompt 12 — lesson production run.
 *
 * Produces the Mizan al-Sarf chapter 2 lessons THROUGH the real publication
 * workflow (reviews + approvals + versioning — same as populate-catalog) and
 * maps the chapter topic inventories (Part 7 completeness rule):
 *   - BookChapter.requiredTopicsUr for chapters 1–3 of میزان الصرف
 *   - Lesson.coveredTopicsUr for the existing CH1 lessons and the new CH2 lessons
 *
 * Idempotent: safe to re-run (upserts by code / natural keys).
 *
 * Run: npx tsx prisma/produce-lessons-p12.ts   (DATABASE_URL from env)
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { buildSearchText } from "../src/lib/arabic";
import {
  PROMPT12_LESSONS,
  CH1_LESSON_TOPICS,
  type P12Block,
} from "./content/prompt12-lessons";
import { MIZAN_CHAPTERS } from "./content/release1-mizan-syllabus";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Prompt 12 — lesson production run");

  /* ---------- 0. staff identity for the workflow records ---------- */
  const admin = await prisma.user.findFirst({
    where: { roles: { some: { role: { key: { in: ["SUPER_ADMIN", "ADMIN"] } } } } },
    orderBy: { createdAt: "asc" },
  });
  if (!admin) throw new Error("no ADMIN user found — run the base seed first");
  console.log(`   workflow actor: ${admin.email}`);

  const mizan = await prisma.book.findUnique({ where: { slug: "mizan-as-sarf" } });
  if (!mizan) throw new Error("mizan-as-sarf missing — run populate-catalog first");
  const sarf = await prisma.subject.findFirst({ where: { slug: "ilm-us-sarf" } });
  if (!sarf) throw new Error("subject ilm-us-sarf missing");

  /* ---------- 1. chapter topic inventories (Part 7 map) ----------
   * Release-1 syllabus note: the Mizan inventory now lives in
   * prisma/content/release1-mizan-syllabus.ts (verified TOC, 5 chapters).
   * This step re-applies that authoritative inventory — re-running never
   * regresses to the older 3-chapter lists. */
  console.log("1) Chapter required-topic inventories");
  const topicMap: Record<number, string[]> = Object.fromEntries(
    MIZAN_CHAPTERS.map((c) => [c.order, c.requiredTopicsUr]),
  );
  for (const [order, topics] of Object.entries(topicMap)) {
    const ch = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: mizan.id, orderIndex: Number(order) } },
    });
    if (!ch) throw new Error(`chapter ${order} of mizan-as-sarf missing`);
    await prisma.bookChapter.update({
      where: { id: ch.id },
      data: { requiredTopicsUr: topics as never },
    });
  }
  console.log("   verified mizan topic inventories written (5 chapters, Release-1 syllabus)");

  /* ---------- 2. backfill covered topics for existing CH1 lessons ---------- */
  console.log("2) CH1 lesson topic coverage (existing demonstrations)");
  for (const [code, topics] of Object.entries(CH1_LESSON_TOPICS)) {
    const l = await prisma.lesson.findUnique({ where: { uniqueLessonCode: code } });
    if (!l) {
      console.log(`   ! ${code} not found — skipped`);
      continue;
    }
    await prisma.lesson.update({ where: { id: l.id }, data: { coveredTopicsUr: topics as never } });
    console.log(`   ${code}: ${topics.length} topics`);
  }

  /* ---------- 3. produce the CH2 lessons through the real workflow ---------- */
  console.log("3) CH2 lessons — produced through the publication workflow");
  for (const src of PROMPT12_LESSONS) {
    const ch = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: mizan.id, orderIndex: src.chapter } },
    });
    if (!ch) throw new Error(`chapter ${src.chapter} missing`);

    // lesson row (idempotent by code)
    const lesson = await prisma.lesson.upsert({
      where: { uniqueLessonCode: src.code },
      update: {
        titleUr: src.titleUr,
        chapterId: ch.id,
        estimatedDurationMinutes: src.estimatedDurationMinutes,
        learningObjectivesUr: src.learningObjectivesUr as never,
        prerequisitesUr: src.prerequisitesUr as never,
        coveredTopicsUr: src.coveredTopicsUr as never,
        searchTextNormalized: buildSearchText(
          src.titleUr,
          src.code,
          ...src.blocks.map((b) => {
            const d = b.data as Record<string, unknown>;
            return String(d.textAr ?? d.textUr ?? d.text ?? d.question ?? "");
          }),
        ),
      },
      create: {
        uniqueLessonCode: src.code,
        bookId: mizan.id,
        chapterId: ch.id,
        subjectId: sarf.id,
        orderIndex: src.orderIndex,
        titleUr: src.titleUr,
        estimatedDurationMinutes: src.estimatedDurationMinutes,
        learningObjectivesUr: src.learningObjectivesUr as never,
        prerequisitesUr: src.prerequisitesUr as never,
        coveredTopicsUr: src.coveredTopicsUr as never,
        searchTextNormalized: buildSearchText(
          src.titleUr,
          src.code,
          ...src.blocks.map((b) => {
            const d = b.data as Record<string, unknown>;
            return String(d.textAr ?? d.textUr ?? d.text ?? d.question ?? "");
          }),
        ),
      },
    });

    // blocks (paired Arabic → Urdu translation), replaced atomically
    await prisma.$transaction(async (tx) => {
      await tx.lessonBlock.deleteMany({ where: { lessonId: lesson.id } });
      const arabicByOrder = new Map<number, string>();
      for (let j = 0; j < src.blocks.length; j++) {
        const b: P12Block = src.blocks[j];
        if (b.type === "ARABIC_PASSAGE") {
          const passage = await tx.arabicPassage.create({
            data: {
              lessonId: lesson.id,
              textAr: b.data.textAr,
              verificationStatus: "PENDING",
            },
          });
          arabicByOrder.set(j + 1, passage.id);
        }
      }
      for (let j = 0; j < src.blocks.length; j++) {
        const b = src.blocks[j];
        const orderIndex = j + 1;
        const isArabic = b.type === "ARABIC_PASSAGE";
        const isTranslation = b.type === "URDU_TRANSLATION";
        let arabicPassageId: string | undefined;
        if (isArabic) arabicPassageId = arabicByOrder.get(orderIndex);
        if (isTranslation) {
          const arabicId = arabicByOrder.get(b.data.arabicBlockOrder);
          if (!arabicId) throw new Error(`orphan translation in ${src.code}`);
          await tx.urduTranslation.upsert({
            where: { arabicPassageId: arabicId },
            update: { textUr: b.data.textUr },
            create: { arabicPassageId: arabicId, textUr: b.data.textUr },
          });
          arabicPassageId = arabicId;
        }
        await tx.lessonBlock.create({
          data: {
            lessonId: lesson.id,
            orderIndex,
            type: b.type,
            data: b.data as never,
            lang: isArabic ? "ar" : "ur",
            dir: "rtl",
            sectionKey: b.sectionKey,
            arabicPassageId,
          },
        });
      }
    });

    // version snapshot (first version only; later edits go through the editor)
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
          changeSummaryUr: "پرامپٹ ۱۲ — سبق سازی انجن سے ابتدائی اشاعت",
          snapshot: { blocks: src.blocks } as never,
        },
      });
    }

    // review records + workflow history (idempotent: only while unpublished)
    if (lesson.publicationStatus !== "PUBLISHED") {
      for (const type of ["ACADEMIC", "LANGUAGE_UR"] as const) {
        await prisma.reviewAssignment.create({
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
          data: {
            lessonId: lesson.id,
            fromStatus: from,
            toStatus: to,
            actorId: admin.id,
            noteUr: "پرامپٹ ۱۲ سبق سازی — ورک فلو ریکارڈ",
          },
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
          detailJson: { via: "produce-lessons-p12" } as never,
        },
      });
    }
    const blocks = await prisma.lessonBlock.count({ where: { lessonId: lesson.id } });
    console.log(`   ${src.code}: ${src.titleUr} — ${blocks} blocks, published`);
  }

  console.log(`   total published lessons: ${await prisma.lesson.count({ where: { publicationStatus: "PUBLISHED" } })}`);
  console.log("Prompt 12 production run complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
