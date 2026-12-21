import "server-only";
import { prisma } from "@/server/db";
import { ApiError } from "@/server/http";
import { buildSearchText } from "@/lib/arabic";

/**
 * Lesson content service — writes typed blocks, pairs each Arabic passage
 * with its Urdu translation (ARABIC_PASSAGE → ArabicPassage row, and the
 * paired URDU_TRANSLATION block references it), and maintains the normalised
 * search column. Block order is authoritative and 1-based.
 */
export interface BlockInput {
  sectionKey?: string; // LESSON_SECTION_KEYS (Prompt 7 §4)
  type: string;
  data: {
    textAr?: string;
    textUr?: string;
    text?: string;
    title?: string;
    question?: string;
    items?: unknown[]; // EXAMPLE/GLOSSARY {ar,ur,note} | NARRATORS {nameAr,nameUr,roleUr}
    headers?: string[];
    rows?: string[][];
    arabicBlockOrder?: number;
    [key: string]: unknown;
  };
}

/**
 * Pre-validate block pairing BEFORE any write: every URDU_TRANSLATION must
 * reference an ARABIC_PASSAGE block in the same payload (the translation
 * always sits immediately beneath its Arabic source).
 */
export function validateBlockPairs(blocks: BlockInput[]): void {
  const arabicOrders = new Set<number>();
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].type === "ARABIC_PASSAGE") arabicOrders.add(i + 1);
  }
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.type === "URDU_TRANSLATION") {
      const source = Number(block.data.arabicBlockOrder ?? 0);
      if (!arabicOrders.has(source)) {
        throw new ApiError(
          400,
          "ORPHAN_TRANSLATION",
          `ترجمہ بلاک ${i + 1} کا عربی بلاک ${source} موجود نہیں — ہر ترجمہ اپنے عربی متن کے فوراً نیچے ہوتا ہے`,
        );
      }
    }
  }
}

export async function createLesson(input: {
  uniqueLessonCode: string;
  bookId: string;
  chapterId?: string;
  moduleId?: string;
  subjectId: string;
  orderIndex: number;
  titleUr: string;
  estimatedDurationMinutes?: number;
  learningObjectivesUr?: string[];
  authorId: string;
}) {
  return prisma.lesson.create({
    data: {
      uniqueLessonCode: input.uniqueLessonCode,
      bookId: input.bookId,
      chapterId: input.chapterId,
      moduleId: input.moduleId,
      subjectId: input.subjectId,
      orderIndex: input.orderIndex,
      titleUr: input.titleUr,
      estimatedDurationMinutes: input.estimatedDurationMinutes ?? 15,
      learningObjectivesUr: input.learningObjectivesUr as never,
      searchTextNormalized: buildSearchText(input.titleUr, input.uniqueLessonCode),
    },
  });
}

/**
 * Replace a lesson's blocks atomically. For each ARABIC_PASSAGE block an
 * ArabicPassage row is created; the URDU_TRANSLATION block that references
 * it (via arabicBlockOrder) is linked and an UrduTranslation row is stored,
 * so translation and original stay inseparable at the data level too.
 */
export async function writeLessonBlocks(
  lessonId: string,
  blocks: BlockInput[],
  editorId: string,
  options?: { changeSummaryUr?: string },
): Promise<{ lessonVersion: number }> {
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) throw new ApiError(404, "NOT_FOUND", "سبق موجود نہیں");

  if (lesson.publicationStatus === "PUBLISHED") {
    throw new ApiError(
      409,
      "PUBLISHED_IMMUTABLE",
      "شائع شدہ سبق براہِ راست تبدیل نہیں ہو سکتا — نیا ورژن بنائیں",
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.lessonBlock.deleteMany({ where: { lessonId } });

    const arabicByOrder = new Map<number, string>(); // orderIndex → ArabicPassage id
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      const orderIndex = i + 1;
      if (block.type === "ARABIC_PASSAGE") {
        const passage = await tx.arabicPassage.create({
          data: {
            lessonId,
            textAr: String(block.data.textAr ?? ""),
            volume: block.data.volume ? String(block.data.volume) : undefined,
            page: block.data.page ? String(block.data.page) : undefined,
            verificationStatus: "PENDING",
          },
        });
        arabicByOrder.set(orderIndex, passage.id);
      }
    }

    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      const orderIndex = i + 1;

      if (block.type === "ARABIC_PASSAGE") {
        await tx.lessonBlock.create({
          data: {
            lessonId,
            orderIndex,
            type: block.type,
            data: block.data as never,
            lang: "ar",
            dir: "rtl",
            arabicPassageId: arabicByOrder.get(orderIndex),
            sectionKey: block.sectionKey,
          },
        });
      } else if (block.type === "URDU_TRANSLATION") {
        const sourceOrder = Number(block.data.arabicBlockOrder ?? 0);
        const arabicId = arabicByOrder.get(sourceOrder);
        if (!arabicId) {
          throw new ApiError(
            400,
            "ORPHAN_TRANSLATION",
            `ترجمہ بلاک ${orderIndex} کا عربی بلاک ${sourceOrder} موجود نہیں — ہر ترجمہ اپنے عربی متن کے فوراً نیچے ہوتا ہے`,
          );
        }
        await tx.urduTranslation.create({
          data: { arabicPassageId: arabicId, textUr: String(block.data.textUr ?? "") },
        });
        await tx.lessonBlock.create({
          data: {
            lessonId,
            orderIndex,
            type: block.type,
            data: block.data as never,
            lang: "ur",
            dir: "rtl",
            arabicPassageId: arabicId,
            sectionKey: block.sectionKey,
          },
        });
      } else {
        const lang =
          block.type === "EXPLANATION_UR" || block.type === "EDITOR_NOTE" ? "ur" : "ur";
        await tx.lessonBlock.create({
          data: {
            lessonId,
            orderIndex,
            type: block.type,
            data: block.data as never,
            lang,
            dir: "rtl",
            sectionKey: block.sectionKey,
          },
        });
      }
    }
  });

  // keep the search column in sync with block content
  const textParts = blocks.map((b) =>
    [b.data.textAr, b.data.textUr, b.data.text, b.data.title, b.data.question]
      .filter(Boolean)
      .join(" "),
  );
  await prisma.lesson.update({
    where: { id: lessonId },
    data: { searchTextNormalized: buildSearchText(lesson.titleUr, ...textParts) },
  });

  // version every save — no silent overwrites
  const { snapshotLessonVersion } = await import("./publish");
  const version = await snapshotLessonVersion(
    lessonId,
    editorId,
    options?.changeSummaryUr ?? "بلاکس کی تحریر",
  );
  return { lessonVersion: version };
}

/** Students may only read PUBLISHED lessons (state machine §4). */
export async function getPublishedLessonForStudent(lessonId: string) {
  const lesson = await prisma.lesson.findFirst({
    where: {
      AND: [{ OR: [{ id: lessonId }, { uniqueLessonCode: lessonId }] }, { publicationStatus: "PUBLISHED" }],
    },
    include: {
      blocks: { orderBy: { orderIndex: "asc" } },
      book: { include: { author: true } },
      references: true,
      videos: true,
    },
  });
  if (!lesson) {
    throw new ApiError(404, "NOT_FOUND", "یہ سبق موجود نہیں یا ابھی شائع نہیں ہوا");
  }
  return lesson;
}
