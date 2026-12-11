/**
 * Release 3 — lesson production run, batch R3-1 (باب ۱–۲ of الکافیہ).
 *
 * Produces the first 8 Kafiya lessons — chapter 1 (تعارفِ الکافیہ: مصنف و
 * کتاب، کلمہ و کلام، اعراب و بناء و علامات، ممنوع من الصرف) and chapter 2
 * (مرفوعات ۱: فاعل و اقسامہ، تنازع، مفعول ما لم یسم فاعلہ) — through the
 * real publication workflow (shared Prompt-12 engine). Batches R3-2…R3-8 run
 * later from this same script pattern; the engine is idempotent, so switching
 * the lesson list is safe.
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
 * Run: npx tsx prisma/produce-release3-lessons.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { KAFIYA_CHAPTERS } from "./content/release3-kafiya-syllabus";
import { ch1L01, ch1L02, ch1L03, ch1L04 } from "./content/release3-kafiya-lessons-ch1";
import { ch2L01, ch2L02, ch2L03, ch2L04 } from "./content/release3-kafiya-lessons-ch2";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 3 — lesson production run (batch R3-1: الکافیہ، باب ۱–۲)");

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
  console.log("2) R3-1 lessons — produced through the publication workflow (shared engine)");
  await produceLessons(prisma, {
    bookSlug: "al-kafiya",
    subjectSlug: "ilm-un-nahw",
    lessons: [ch1L01, ch1L02, ch1L03, ch1L04, ch2L01, ch2L02, ch2L03, ch2L04],
    moduleByChapter: { 1: 1, 2: 2 }, // chapters 1-2 sit in syllabus modules 1-2 (مبانیِ کافیہ / المرفوعات)
    workflowLabel: "ریلیز-۳ سبق سازی — بیچ R3-1",
  });

  /* ---------- 3. honest batch summary ---------- */
  const published = await prisma.lesson.count({
    where: { bookId: kafiya.id, publicationStatus: "PUBLISHED" },
  });
  const draft = await prisma.lesson.count({
    where: { bookId: kafiya.id, publicationStatus: "DRAFT" },
  });
  console.log(`\nsummary: kafiya published=${published} (of 61 planned), remaining DRAFT=${draft}`);
  if (published < 8 || published > 61) throw new Error(`unexpected published count: ${published}`);
  console.log("Release 3 (al-Kafiya) batch R3-1 complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
