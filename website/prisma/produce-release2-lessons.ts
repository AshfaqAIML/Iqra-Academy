/**
 * Release 2 — lesson production run, batch R2-6 (باب ۷–۸ of نحوِ میر — FINAL).
 *
 * Produces the last 8 Nahw Mir lessons — chapter 7 (اسمائے عاملہ کے ۱۱
 * خاندان + عواملِ معنوی + توابعِ خمسہ) and chapter 8 (منصرف/غیر منصرف +
 * اسبابِ منعِ صرف + حروفِ غیر عاملہ + پوری کتاب کا جامع مراجعہ) — through
 * the real publication workflow (shared Prompt-12 engine). Completes the
 * book at 39/39 lessons. Batches R2-1…R2-5 ran earlier from this same
 * script; the engine is idempotent, so switching the lesson list is safe.
 *
 * Integrity: all quotes come from the usul.ai digitization (Maktabat
 * al-Faisal ed. 1408 AH), which R2-5 proved carries the FULL matn —
 * chapter 7 = الباب الثالث (الأسماء العاملة) + العوامل المعنوية +
 * خاتمہ الفصل الأول (التوابع); chapter 8 = خاتمہ الفصل الثاني والثالث
 * (المنصرف/غیر المنصرف + الحروف غیر العاملة, ending with «تمت»).
 * Verbatim harvest: docs/release2-matn-usul-pages-22-47.txt. Citations by
 * باب/فصل title, never Bushra-edition page numbers; the edition-count
 * difference (16 vs 17 non-operative letter families) is noted inside
 * CH08-L02 itself. Explanations remain academy-authored.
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
  ch7L01,
  ch7L02,
  ch7L03,
  ch7L04,
  ch7L05,
  ch7L06,
} from "./content/release2-nahw-lessons-ch7";
import { ch8L01, ch8L02 } from "./content/release2-nahw-lessons-ch8";
import { ch4L03 } from "./content/release2-nahw-lessons-ch4"; // matn-audit repair (see RELEASE2_MATN_AUDIT.md)
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 2 — lesson production run (batch R2-6: نحوِ میر، باب ۷–۸ — FINAL)");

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
  console.log("2) R2-6 lessons — produced through the publication workflow (shared engine)");
  await produceLessons(prisma, {
    bookSlug: "nahw-mir",
    subjectSlug: "ilm-un-nahw",
    lessons: [
      ch7L01, ch7L02, ch7L03, ch7L04, ch7L05, ch7L06,
      ch8L01, ch8L02,
    ],
    moduleByChapter: { 7: 4, 8: 4 }, // chapters 7-8 sit in syllabus module 4 (اسمائے عاملہ، توابع اور خاتمہ)
    workflowLabel: "ریلیز-۲ سبق سازی — بیچ R2-6 (آخری)",
  });

  /* ---------- 3. matn-audit repair refresh ----------
   * The R2 close-out matn audit (scripts/verify-release2-matn-quotes.mjs
   * against the full usul.ai API corpus, docs/release2-matn-usul-full.txt)
   * found four passages with small drift from the matn's exact wording.
   * Three were ch7–8 lessons (refreshed above, same run); ch4-L03 sits in
   * an earlier batch, so it is re-published here from its corrected source
   * file. See docs/RELEASE2_MATN_AUDIT.md. */
  console.log("3) Matn-audit repair — re-publish the corrected R2-3 lesson (CH04-L03)");
  await produceLessons(prisma, {
    bookSlug: "nahw-mir",
    subjectSlug: "ilm-un-nahw",
    lessons: [ch4L03],
    moduleByChapter: { 4: 2 }, // chapter 4 sits in syllabus module 2 (اسم کی تقسیمات — chapters 3-4)
    workflowLabel: "ریلیز-۲ متن-آڈٹ اصلاح",
  });

  const nahwLessons = await prisma.lesson.count({
    where: { bookId: nahwMir.id, publicationStatus: "PUBLISHED" },
  });
  const total = await prisma.lesson.count({ where: { publicationStatus: "PUBLISHED" } });
  console.log(`   nahw-mir published: ${nahwLessons} (planned 39) — platform total published: ${total}`);
  console.log("Release 2 production run (batch R2-6) complete — نحوِ میر مکمل.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
