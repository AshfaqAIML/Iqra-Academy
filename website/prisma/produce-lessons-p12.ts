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
import {
  PROMPT12_LESSONS,
  CH1_LESSON_TOPICS,
} from "./content/prompt12-lessons";
import { MIZAN_CHAPTERS } from "./content/release1-mizan-syllabus";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Prompt 12 — lesson production run");

  const mizan = await prisma.book.findUnique({ where: { slug: "mizan-as-sarf" } });
  if (!mizan) throw new Error("mizan-as-sarf missing — run populate-catalog first");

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

  /* ---------- 3. produce the CH2 lessons through the shared workflow ---------- */
  console.log("3) CH2 lessons — produced through the publication workflow (shared engine)");
  await produceLessons(prisma, {
    bookSlug: "mizan-as-sarf",
    subjectSlug: "ilm-us-sarf",
    lessons: PROMPT12_LESSONS,
    moduleByChapter: { 1: 1, 2: 2 }, // syllabus modules M1/M2 (release1-mizan-syllabus)
    workflowLabel: "پرامپٹ ۱۲ سبق سازی",
  });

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
