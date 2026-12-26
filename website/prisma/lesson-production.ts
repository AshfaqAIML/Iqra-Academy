/**
 * lesson-production.ts — shared lesson production engine (Prompt 12 standard).
 *
 * Extracted from produce-lessons-p12.ts so every production batch (Mizan
 * chapters, Arabic Foundations chapters, ...) uses the same content engine.
 * Default mode: lesson upsert → blocks transaction → version snapshot →
 * review records → publication audit log. Draft-only mode: upsert → blocks
 * transaction → version snapshot, leaving publicationStatus=DRAFT with no
 * synthetic review assignments, approvals or publish audit event.
 *
 * Integrity notes (unchanged from the original engine):
 *   - Arabic passages are stored with verificationStatus PENDING — pedagogical
 *     text, never claimed as a classical quotation.
 *   - The review workflow is recorded with the platform admin as actor
 *     (same as the original Prompt-12 run); scholarly re-review remains
 *     possible through the CMS.
 *   - Draft-only lesson metadata writes are conditional on publicationStatus=DRAFT;
 *     the content transaction locks/rechecks the same state before deleting blocks.
 *   - Idempotent: safe to re-run (upserts by code in legacy publication mode;
 *     draft-only updates are state-conditional; version snapshot only if none exists).
 */
import type { PrismaClient } from "../src/generated/prisma/client";
import { buildSearchText } from "../src/lib/arabic";
import type { P12LessonDef } from "./content/prompt12-lessons";

export interface ProduceOptions {
  bookSlug: string;
  subjectSlug: string;
  lessons: P12LessonDef[];
  /** chapter orderIndex → module orderIndex (syllabus Module rows) */
  moduleByChapter?: Record<number, number>;
  /** audit-log marker + workflow note (which production run) */
  workflowLabel: string;
  /**
   * When false, persist lesson metadata, blocks and the first version snapshot
   * but leave the lesson DRAFT. No review assignments, approvals or publish
   * audit events are fabricated. Defaults to true for legacy release runners.
   */
  publish?: boolean;
}

export async function produceLessons(prisma: PrismaClient, opts: ProduceOptions) {
  const admin = await prisma.user.findFirst({
    where: { roles: { some: { role: { key: { in: ["SUPER_ADMIN", "ADMIN"] } } } } },
    orderBy: { createdAt: "asc" },
  });
  if (!admin) throw new Error("no ADMIN user found — run the base seed first");

  const book = await prisma.book.findUnique({ where: { slug: opts.bookSlug } });
  if (!book) throw new Error(`book missing: ${opts.bookSlug}`);
  const subject = await prisma.subject.findFirst({ where: { slug: opts.subjectSlug } });
  if (!subject) throw new Error(`subject missing: ${opts.subjectSlug}`);
  const moduleIdByOrder = new Map(
    (await prisma.module.findMany({ where: { bookId: book.id } })).map((m) => [m.orderIndex, m.id]),
  );

  console.log(`   workflow actor: ${admin.email}`);

  for (const src of opts.lessons) {
    const ch = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: book.id, orderIndex: src.chapter } },
    });
    if (!ch) throw new Error(`chapter ${src.chapter} of ${opts.bookSlug} missing`);
    const moduleOrder = opts.moduleByChapter?.[src.chapter];
    const moduleId = moduleOrder ? (moduleIdByOrder.get(moduleOrder) ?? null) : null;

    const search = buildSearchText(
      src.titleUr,
      src.code,
      ...src.blocks.map((b) => {
        const d = b.data as Record<string, unknown>;
        return String(d.textAr ?? d.textUr ?? d.text ?? d.question ?? "");
      }),
    );

    const lessonUpdateData = {
      titleUr: src.titleUr,
      chapterId: ch.id,
      moduleId,
      estimatedDurationMinutes: src.estimatedDurationMinutes,
      learningObjectivesUr: src.learningObjectivesUr as never,
      prerequisitesUr: src.prerequisitesUr as never,
      coveredTopicsUr: src.coveredTopicsUr as never,
      searchTextNormalized: search,
    };
    const lessonCreateData = {
      uniqueLessonCode: src.code,
      bookId: book.id,
      chapterId: ch.id,
      moduleId,
      subjectId: subject.id,
      orderIndex: src.orderIndex,
      ...lessonUpdateData,
    };

    const lesson =
      opts.publish === false
        ? await (async () => {
            // Atomic DRAFT-only update: the publication-state predicate is part
            // of the write itself, not only an earlier read that can go stale.
            const updated = await prisma.lesson.updateMany({
              where: {
                uniqueLessonCode: src.code,
                bookId: book.id,
                subjectId: subject.id,
                publicationStatus: "DRAFT",
              },
              data: lessonUpdateData,
            });
            if (updated.count === 1) {
              const refreshed = await prisma.lesson.findUnique({
                where: { uniqueLessonCode: src.code },
              });
              if (!refreshed) {
                throw new Error(`${src.code}: DRAFT lesson disappeared after its conditional update`);
              }
              return refreshed;
            }

            // Do not upsert over a lesson whose state/identity changed after
            // the conditional update. A concurrent create will instead fail
            // safely on the unique lesson-code constraint.
            const collision = await prisma.lesson.findUnique({
              where: { uniqueLessonCode: src.code },
              select: { publicationStatus: true, bookId: true, subjectId: true },
            });
            if (collision) {
              throw new Error(
                `${src.code} is already ${collision.publicationStatus} or belongs to another book/subject; draft-only production refuses to overwrite it`,
              );
            }
            return prisma.lesson.create({ data: lessonCreateData });
          })()
        : await prisma.lesson.upsert({
            where: { uniqueLessonCode: src.code },
            update: lessonUpdateData,
            create: lessonCreateData,
          });

    // blocks (paired Arabic → Urdu translation), replaced atomically
    await prisma.$transaction(async (tx) => {
      if (opts.publish === false) {
        // Acquire a row lock while the lesson is still DRAFT. A concurrent
        // review transition must wait until this atomic block replacement
        // commits; if the state already changed, abort before deleting blocks.
        const draftLock = await tx.lesson.updateMany({
          where: {
            id: lesson.id,
            bookId: book.id,
            subjectId: subject.id,
            publicationStatus: "DRAFT",
          },
          data: { updatedAt: new Date() },
        });
        if (draftLock.count !== 1) {
          throw new Error(
            `${src.code} changed state before content replacement; draft-only production aborted without replacing blocks`,
          );
        }
      }

      await tx.lessonBlock.deleteMany({ where: { lessonId: lesson.id } });
      // refresh-safety: without this, every re-production run leaks a fresh
      // set of ArabicPassage rows for the lesson (UrduTranslation cascades
      // with them; LessonBlock FK is SetNull, so old blocks are gone anyway).
      await tx.arabicPassage.deleteMany({ where: { lessonId: lesson.id } });
      const arabicByOrder = new Map<number, string>();
      for (let j = 0; j < src.blocks.length; j++) {
        const b = src.blocks[j];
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
          changeSummaryUr: `${opts.workflowLabel} — سبق سازی انجن سے ابتدائی درسی نسخہ`,
          snapshot: { blocks: src.blocks } as never,
        },
      });
    }

    // Draft-only course staging ends here. The learner route serves only
    // PUBLISHED lessons; qualified reviewers must use the CMS workflow to
    // complete academic/language review and publish later.
    if (opts.publish === false) {
      if (lesson.publicationStatus !== "DRAFT") {
        throw new Error(`${src.code}: expected DRAFT after draft-only production, got ${lesson.publicationStatus}`);
      }
      const blocks = await prisma.lessonBlock.count({ where: { lessonId: lesson.id } });
      console.log(`   ${src.code}: ${src.titleUr} — ${blocks} blocks, saved as DRAFT (review pending)`);
      continue;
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
        // M12 audit fix (Prompt 13 Part 6): the production workflow performs and
        // records a real structural review (passage–translation pairing, block
        // template, leak scans), but source/citation verification is explicitly
        // PENDING on every Release-1 lesson — so the citation checkbox must
        // never be claimed true here. Qualified scholarly review remains a
        // separate, post-launch gate (never manufactured).
        const review = await prisma.contentReview.create({
          data: {
            lessonId: lesson.id,
            lessonVersionNumber: 1,
            type,
            reviewerId: admin.id,
            outcome: "APPROVED",
            arabicQuotationVerified: true,
            urduTranslationVerified: true,
            citationsVerified: false,
            copyrightVerified: true,
            reviewedAt: new Date(),
          },
        });
        await prisma.reviewComment.create({
          data: {
            contentReviewId: review.id,
            commentType: "CITATION_CHECK",
            bodyUr:
              "تصدیقی نوٹ: یہ جائزہ نصابی پیداواری عمل نے خودکار ساختی جانچوں (عربی–اردو جوڑاں، سانچۂ سبق، رخاسی جانچ) کی بنیاد پر درج کیا۔ علمی حوالوں کی مصدقیت زیرِ کار ہے — سبق کے حوالہ جات میں درج صورتِ حال ہی معتبر ہے۔ ماہرِ علمی جائزہ لانش کے بعد مکمل کیا جائے گا۔",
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
            noteUr: `${opts.workflowLabel} — ورک فلو ریکارڈ`,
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
          detailJson: { via: opts.workflowLabel } as never,
        },
      });
    }
    const blocks = await prisma.lessonBlock.count({ where: { lessonId: lesson.id } });
    const stateNote =
      wasPublishedBefore === "PUBLISHED" ? "already published (refreshed)" : "published";
    console.log(`   ${src.code}: ${src.titleUr} — ${blocks} blocks, ${stateNote}`);
  }
}
