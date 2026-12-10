/**
 * Release 2 — lesson production run, batch R2-1 (باب ۱–۲ of نحوِ میر).
 *
 * Produces the 7 Nahw Mir lessons of chapters 1–2 THROUGH the real
 * publication workflow (shared Prompt-12 engine: reviews + approvals +
 * versioning) — same as every production batch since Prompt 12.
 *
 * Integrity: Arabic passages are academy-authored pedagogical sentences
 * (تعلیمی متن), never claimed as quotations from the matn; citation
 * verification stays honestly PENDING on every lesson.
 *
 * Idempotent: safe to re-run (upserts by code; re-runs only refresh content).
 *
 * Run: npx tsx prisma/produce-release2-lessons.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { NAHW_MIR_CHAPTERS } from "./content/release2-nahw-mir-syllabus";
import { ch1L01, ch1L02, ch1L03, ch1L04 } from "./content/release2-nahw-lessons-ch1";
import { ch2L01, ch2L02, ch2L03 } from "./content/release2-nahw-lessons-ch2";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 2 — lesson production run (batch R2-1: نحوِ میر، باب ۱–۲)");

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
  console.log("2) R2-1 lessons — produced through the publication workflow (shared engine)");
  await produceLessons(prisma, {
    bookSlug: "nahw-mir",
    subjectSlug: "ilm-un-nahw",
    lessons: [ch1L01, ch1L02, ch1L03, ch1L04, ch2L01, ch2L02, ch2L03],
    moduleByChapter: { 1: 1, 2: 1 }, // both chapters sit in syllabus module 1 (مبانیِ نحو)
    workflowLabel: "ریلیز-۲ سبق سازی — بیچ R2-1",
  });

  const nahwLessons = await prisma.lesson.count({
    where: { bookId: nahwMir.id, publicationStatus: "PUBLISHED" },
  });
  const total = await prisma.lesson.count({ where: { publicationStatus: "PUBLISHED" } });
  console.log(`   nahw-mir published: ${nahwLessons} (planned 39) — platform total published: ${total}`);
  console.log("Release 2 production run (batch R2-1) complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
