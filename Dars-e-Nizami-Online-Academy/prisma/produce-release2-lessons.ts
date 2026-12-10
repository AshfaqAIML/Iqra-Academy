/**
 * Release 2 — lesson production run, batch R2-4 (باب ۵ of نحوِ میر).
 *
 * Produces the 5 Nahw Mir lessons of chapter 5 (حروفِ عاملہ: جر، مشبہ بفعل،
 * لائے نفیِ جنس، ندا، نواصب، جوازم) through the real publication workflow
 * (shared Prompt-12 engine). Batches R2-1…R2-3 ran earlier from this same
 * script; the engine is idempotent, so switching the lesson list is safe.
 *
 * Integrity: as in R2-3, Arabic passages quote the ACTUAL matn (فصل فی
 * عوامل الإعراب — الباب الأول: الحروف العاملة) from the usul.ai
 * digitization (Maktabat al-Faisal ed. 1408 AH); citations by section title,
 * never Bushra-edition page numbers. NOTE: this digitization ends at this
 * باب — chapters 6–8 (افعال/اسماء عاملہ) will need another source in their
 * batches (see docs/RELEASE2_MATN_NOTES.md).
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
  ch5L01,
  ch5L02,
  ch5L03,
  ch5L04,
  ch5L05,
} from "./content/release2-nahw-lessons-ch5";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 2 — lesson production run (batch R2-4: نحوِ میر، باب ۵)");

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
  console.log("2) R2-4 lessons — produced through the publication workflow (shared engine)");
  await produceLessons(prisma, {
    bookSlug: "nahw-mir",
    subjectSlug: "ilm-un-nahw",
    lessons: [ch5L01, ch5L02, ch5L03, ch5L04, ch5L05],
    moduleByChapter: { 5: 3 }, // chapter 5 sits in syllabus module 3 (عواملِ لفظیہ)
    workflowLabel: "ریلیز-۲ سبق سازی — بیچ R2-4",
  });

  const nahwLessons = await prisma.lesson.count({
    where: { bookId: nahwMir.id, publicationStatus: "PUBLISHED" },
  });
  const total = await prisma.lesson.count({ where: { publicationStatus: "PUBLISHED" } });
  console.log(`   nahw-mir published: ${nahwLessons} (planned 39) — platform total published: ${total}`);
  console.log("Release 2 production run (batch R2-4) complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
