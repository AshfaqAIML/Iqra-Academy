/**
 * Release 2 — lesson production run, batch R2-3 (باب ۴ of نحوِ میر).
 *
 * Produces the 6 Nahw Mir lessons of chapter 4 (اسم متمکن کی سولہ اقسام +
 * اعرابِ مضارع) through the real publication workflow (shared Prompt-12
 * engine). Batches R2-1/R2-2 ran earlier from this same script; the engine is
 * idempotent, so switching the lesson list is safe.
 *
 * Integrity upgrade for this batch: Arabic passages are the ACTUAL matn text
 * from the usul.ai digitization (Maktabat al-Faisal ed. 1408 AH) — quoted
 * by section title, never by Bushra-edition page numbers (different
 * edition). Explanations/tables/exercises remain academy-authored. The same
 * refresh was applied to ch3 L05/L06 (their passages now carry the matn's
 * own seven-type معرفہ and four علاماتِ تانیث lists). See
 * docs/RELEASE2_MATN_NOTES.md.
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
  ch4L01,
  ch4L02,
  ch4L03,
  ch4L04,
  ch4L05,
  ch4L06,
} from "./content/release2-nahw-lessons-ch4";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 2 — lesson production run (batch R2-3: نحوِ میر، باب ۴)");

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
  console.log("2) R2-3 lessons — produced through the publication workflow (shared engine)");
  await produceLessons(prisma, {
    bookSlug: "nahw-mir",
    subjectSlug: "ilm-un-nahw",
    lessons: [ch4L01, ch4L02, ch4L03, ch4L04, ch4L05, ch4L06],
    moduleByChapter: { 4: 2 }, // chapter 4 sits in syllabus module 2 (اسم کی تقسیمات)
    workflowLabel: "ریلیز-۲ سبق سازی — بیچ R2-3",
  });

  const nahwLessons = await prisma.lesson.count({
    where: { bookId: nahwMir.id, publicationStatus: "PUBLISHED" },
  });
  const total = await prisma.lesson.count({ where: { publicationStatus: "PUBLISHED" } });
  console.log(`   nahw-mir published: ${nahwLessons} (planned 39) — platform total published: ${total}`);
  console.log("Release 2 production run (batch R2-3) complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
