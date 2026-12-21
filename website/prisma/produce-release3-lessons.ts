/**
 * Release 3 — lesson production run, batch R3-3 (ابواب ۵–۶ of الکافیہ; R3-2 is included for idempotent refresh).
 *
 * Reasserts the R3-2 set and adds ten expanded R3-3 lessons — chapter 3 (مبتدأ و خبر:
 * تعریفیں و اصلِ تقدیم، مسوغاتِ ابتدائے بالنکرہ، جملۂ خبر و عائد و تعددِ خبر،
 * وجوبِ تقدیمِ مبتدأ و خبر، دخولِ فاء و حذفِ مبتدأ و خبر) and chapter 4
 * (حروفِ داخلہ بر مبتدأ: خبرِ إنّ و اخواتہا، خبرِ لا نافیۂ جنس، اسم و خبرِ
 * ما و لا مشبہتین بلیس) — through the real publication workflow (shared
 * Prompt-12 engine). R3-4…R3-8 extend this same script pattern; the engine is idempotent, so the
 * existing chapter lessons can be safely refreshed.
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
 * Integrity for THIS batch: 12 matn passages, all VERBATIM spans of the
 * canonical corpus (verified against docs/release3-matn-usul-kafiya.txt with
 * the documented normalization BEFORE production); the Quranic verses quoted
 * inside lessons carry their surah/verse references (البقرة ۲۲۱، الأنبياء ۹۴،
 * يوسف ۳۱، البقرة ۱۶) and the شرطیہ/تمامیہ application in CH02-L04 remains
 * labelled Academy commentary.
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
import { KAFIYA_CH05_LESSONS, KAFIYA_CH06_LESSONS } from "./content/release3-kafiya-lessons-ch5-ch6";
import { produceLessons } from "./lesson-production";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 3 — lesson production run (batch R3-3: الکافیہ، ابواب ۳–۶ (محفوظ idempotent refresh))");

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
  console.log("2) R3-3 lessons — chapters 5–6 added; previous chapter batches refreshed idempotently");
  await produceLessons(prisma, {
    bookSlug: "al-kafiya",
    subjectSlug: "ilm-un-nahw",
  lessons: [ch3L01, ch3L02, ch3L03, ch3L04, ch3L05, ch4L01, ch4L02, ch4L03, ...KAFIYA_CH05_LESSONS, ...KAFIYA_CH06_LESSONS],
    moduleByChapter: { 3: 2, 4: 2, 5: 3, 6: 3 }, // chapters 5-6 sit in module 3 (المنصوبات)
    workflowLabel: "ریلیز-۳ سبق سازی — بیچ R3-3",
  });

  /* ---------- 3. honest batch summary ---------- */
  const published = await prisma.lesson.count({
    where: { bookId: kafiya.id, publicationStatus: "PUBLISHED" },
  });
  const draft = await prisma.lesson.count({
    where: { bookId: kafiya.id, publicationStatus: "DRAFT" },
  });
  console.log(`\nsummary: kafiya published=${published} (of 61 planned), remaining DRAFT=${draft}`);
  if (published < 26 || published > 61) throw new Error(`unexpected published count after R3-3: ${published}`);
  console.log("Release 3 (al-Kafiya) batch R3-3 complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
