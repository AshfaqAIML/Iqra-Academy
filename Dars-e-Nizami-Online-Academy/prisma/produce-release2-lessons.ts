/**
 * Release 2 — lesson production run, batch R2-5 (باب ۶ of نحوِ میر).
 *
 * Produces the 6 Nahw Mir lessons of chapter 6 (فعل اور اس کے معمولات —
 * کتاب کا بابِ دوم: فعل معروف/مجہول، فاعل، معمولات، اقسامِ متعدی،
 * ناقصہ، مقاربہ، مدح و ذم، تعجب) through the real publication workflow
 * (shared Prompt-12 engine). Batches R2-1…R2-4 ran earlier from this same
 * script; the engine is idempotent, so switching the lesson list is safe.
 *
 * Integrity: source gap RESOLVED in R2-5 — the usul.ai digitization carries
 * the FULL matn; book pages 22–47 render at /ps/t/nahw-mir/21…/47 (landing
 * page truncates at 21; verbatim harvest in
 * docs/release2-matn-usul-pages-22-47.txt). Chapter 6 quotes the actual
 * matn from الباب الثانی: فی عمل الأفعال; citations by section title,
 * never Bushra-edition page numbers. Explanations remain academy-authored.
 *
 * Idempotent: safe to re-run (upserts by code; re-runs only refresh content).
 *
 * Run: npx tsx prisma/produce-release2-lessons.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { NAHW_MIR_CHAPTERS } from "./content/release2-nahw-mir-syllabus";
import {
  ch6L01,
  ch6L02,
  ch6L03,
  ch6L04,
  ch6L05,
  ch6L06,
} from "./content/release2-nahw-lessons-ch6";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 2 — lesson production run (batch R2-5: نحوِ میر، باب ۶)");

  const nahwMir = await prisma.book.findUnique({ where: { slug: "nahw-mir" } });
  if (!nahwMir) throw new Error("nahw-mir missing — run populate-release2-syllabus first");

  /* ---------- 1. re-assert the verified chapter topic inventories ---------- */
  console.log("1) Chapter required-topic inventories (verified syllabus)");
  const topicMap: Record<number, string[]> = Object.fromEntries(
    NAHW_MIR_CHAPTERS.map((c) => [c.order, c.requiredTopicsUr]),
  );
  for (const [order, topics] of Object.entries(topicMap)) {
    const ch = await prisma.bookChapter.findUnique({
      where: { bookId_orderIndex: { bookId: nahwMir.id, orderIndex: Number(order) } },
    });
    if (!ch) throw new Error(`chapter ${order} of nahw-mir missing`);
    await prisma.bookChapter.update({
      where: { id: ch.id },
      data: { requiredTopicsUr: topics as never },
    });
  }
  console.log("   verified nahw-mir topic inventories written (8 chapters, Release-2 syllabus)");

  /* ---------- 2. produce the batch through the shared workflow ---------- */
  console.log("2) R2-5 lessons — produced through the publication workflow (shared engine)");
  await produceLessons(prisma, {
    bookSlug: "nahw-mir",
    subjectSlug: "ilm-un-nahw",
    lessons: [ch6L01, ch6L02, ch6L03, ch6L04, ch6L05, ch6L06],
    moduleByChapter: { 6: 3 }, // chapter 6 sits in syllabus module 3 (عواملِ لفظیہ — chapters 5-6)
    workflowLabel: "ریلیز-۲ سبق سازی — بیچ R2-5",
  });

  const nahwLessons = await prisma.lesson.count({
    where: { bookId: nahwMir.id, publicationStatus: "PUBLISHED" },
  });
  const total = await prisma.lesson.count({ where: { publicationStatus: "PUBLISHED" } });
  console.log(`   nahw-mir published: ${nahwLessons} (planned 39) — platform total published: ${total}`);
  console.log("Release 2 production run (batch R2-5) complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
