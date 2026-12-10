/**
 * Release 2 — lesson production run, batch R2-2 (باب ۳ of نحوِ میر).
 *
 * Produces the 7 Nahw Mir lessons of chapter 3 through the real publication
 * workflow (shared Prompt-12 engine: reviews + approvals + versioning) — same
 * as every production batch since Prompt 12. Batches R2-1 (chapters 1–2)
 * ran earlier from this same script; the engine is idempotent, so switching
 * the lesson list is safe.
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
import {
  ch3L01,
  ch3L02,
  ch3L03,
  ch3L04,
  ch3L05,
  ch3L06,
  ch3L07,
} from "./content/release2-nahw-lessons-ch3";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 2 — lesson production run (batch R2-2: نحوِ میر، باب ۳)");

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
  console.log("2) R2-2 lessons — produced through the publication workflow (shared engine)");
  await produceLessons(prisma, {
    bookSlug: "nahw-mir",
    subjectSlug: "ilm-un-nahw",
    lessons: [ch3L01, ch3L02, ch3L03, ch3L04, ch3L05, ch3L06, ch3L07],
    moduleByChapter: { 3: 2 }, // chapter 3 sits in syllabus module 2 (اسم کی تقسیمات)
    workflowLabel: "ریلیز-۲ سبق سازی — بیچ R2-2",
  });

  const nahwLessons = await prisma.lesson.count({
    where: { bookId: nahwMir.id, publicationStatus: "PUBLISHED" },
  });
  const total = await prisma.lesson.count({ where: { publicationStatus: "PUBLISHED" } });
  console.log(`   nahw-mir published: ${nahwLessons} (planned 39) — platform total published: ${total}`);
  console.log("Release 2 production run (batch R2-2) complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
