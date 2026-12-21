/**
 * Release 3 — lesson production run, batch R3-8 (باب ۱۲; prior batches are included for idempotent refresh).
 *
 * Reasserts the earlier content batches idempotently, then
 * adds six expanded R3-8 lessons for chapter 12 through the shared
 * Prompt-12 publication engine. R3-5…R3-8 extend this same production pattern.
 *
 * Integrity: every matn quotation comes VERBATIM from the canonical corpus
 * docs/release3-matn-usul-kafiya.txt (usul.ai digitization of the Maktabat
 * al-Adab, Cairo, 1st ed. 2010 edition — محقق: د. صالح عبد العظيم الشاعر).
 * Citations are by the matn's own section titles; the digitization's TOC page
 * anchors are cited only with the edition named. The muhaqqiq's footnotes are
 * excluded from quoted text. Chapter 1's biographical facts come from the
 * same corpus (the muhaqqiq's introduction). Explanations, tables, exercises:
 * Academy-authored. The جملۂ شرطیہ و تمامیہ application in CH02-L04 is
 * explicitly labelled as Academy commentary, never as matn.
 *
 * Idempotent: safe to re-run (upserts by code; re-runs only refresh content).
 *
 * R3-8 contains six expanded chapter 12 lessons. Every matn passage was
 * checked as a continuous span against the canonical corpus before commit.
 * Quranic examples include their surah/verse references. Explanations,
 * tables and exercises remain Academy-authored; scholar review is pending.
 *
 * Run: npx tsx prisma/produce-release3-lessons.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { KAFIYA_CHAPTERS } from "./content/release3-kafiya-syllabus";
import { ch3L01, ch3L02, ch3L03, ch3L04, ch3L05 } from "./content/release3-kafiya-lessons-ch3";
import { ch4L01, ch4L02, ch4L03 } from "./content/release3-kafiya-lessons-ch4";
import { KAFIYA_CH05_LESSONS, KAFIYA_CH06_LESSONS } from "./content/release3-kafiya-lessons-ch5-ch6";
import { KAFIYA_CH07_LESSONS } from "./content/release3-kafiya-lessons-ch7";
import { KAFIYA_CH08_LESSONS } from "./content/release3-kafiya-lessons-ch8";
import { KAFIYA_CH09_LESSONS } from "./content/release3-kafiya-lessons-ch9";
import { KAFIYA_CH10_LESSONS } from "./content/release3-kafiya-lessons-ch10";
import { KAFIYA_CH11_LESSONS } from "./content/release3-kafiya-lessons-ch11";
import { KAFIYA_CH12_LESSONS } from "./content/release3-kafiya-lessons-ch12";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 3 — lesson production run (batch R3-8: الکافیہ، باب ۱۲ (محفوظ idempotent refresh))");

  const kafiya = await prisma.book.findUnique({ where: { slug: "al-kafiya" } });
  if (!kafiya) throw new Error("al-kafiya missing — run populate-release3-syllabus first");

  /* ---------- 1. re-assert the verified chapter topic inventories ---------- */
  console.log("1) Chapter required-topic inventories (verified syllabus)");
  const topicMap: Record<number, string[]> = Object.fromEntries(
    KAFIYA_CHAPTERS.map((c) => [c.order, c.requiredTopicsUr]),
  );
  for (const [order, topics] of Object.entries(topicMap)) {
    const ch = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: kafiya.id, orderIndex: Number(order) } },
    });
    if (!ch) throw new Error(`chapter ${order} of al-kafiya missing`);
    await prisma.bookChapter.update({
      where: { id: ch.id },
      data: { requiredTopicsUr: topics as never },
    });
  }
  console.log("   verified al-kafiya topic inventories written (12 chapters, Release-3 syllabus)");

  /* ---------- 2. produce the batch through the shared workflow ---------- */
  console.log("2) R3-8 lessons — chapter 12 added; previous chapter batches refreshed idempotently");
  await produceLessons(prisma, {
    bookSlug: "al-kafiya",
    subjectSlug: "ilm-un-nahw",
  lessons: [ch3L01, ch3L02, ch3L03, ch3L04, ch3L05, ch4L01, ch4L02, ch4L03, ...KAFIYA_CH05_LESSONS, ...KAFIYA_CH06_LESSONS, ...KAFIYA_CH07_LESSONS, ...KAFIYA_CH08_LESSONS, ...KAFIYA_CH09_LESSONS, ...KAFIYA_CH10_LESSONS, ...KAFIYA_CH11_LESSONS, ...KAFIYA_CH12_LESSONS],
    moduleByChapter: { 3: 2, 4: 2, 5: 3, 6: 3, 7: 3, 8: 4, 9: 4, 10: 5, 11: 6, 12: 6 }, // chapters 10–12 complete module 6
    workflowLabel: "ریلیز-۳ سبق سازی — بیچ R3-8",
  });

  /* ---------- 3. honest batch summary ---------- */
  const published = await prisma.lesson.count({
    where: { bookId: kafiya.id, publicationStatus: "PUBLISHED" },
  });
  const draft = await prisma.lesson.count({
    where: { bookId: kafiya.id, publicationStatus: "DRAFT" },
  });
  console.log(`\nsummary: kafiya published=${published} (of 61 planned), remaining DRAFT=${draft}`);
  if (published < 61 || published > 61) throw new Error(`unexpected published count after R3-8: ${published}`);
  console.log("Release 3 (al-Kafiya) batch R3-8 complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
