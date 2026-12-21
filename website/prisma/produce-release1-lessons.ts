/**
 * Release 1 — lesson production run (Arabic Foundations).
 *
 * Produces the Academy course's lessons through the SAME real publication
 * workflow as Prompt 12 (reviews + approvals + versioning) via the shared
 * engine in prisma/lesson-production.ts. Batches are appended to
 * prisma/content/release1-af-lessons.ts chapter by chapter.
 *
 * Idempotent: safe to re-run (upserts by code; publish records only while
 * unpublished). Existing published lessons are only refreshed, never
 * re-published or duplicated.
 *
 * Run AFTER populate-release1-syllabus.ts:
 *   npx tsx prisma/produce-release1-lessons.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { produceLessons } from "./lesson-production";
import { RELEASE1_AF_CH1_LESSONS } from "./content/release1-af-lessons";
import { RELEASE1_AF_CH2_LESSONS } from "./content/release1-af-lessons-ch2";
import { RELEASE1_AF_CH3_LESSONS } from "./content/release1-af-lessons-ch3";
import { RELEASE1_AF_CH4_LESSONS } from "./content/release1-af-lessons-ch4";
import { RELEASE1_AF_CH5_LESSONS } from "./content/release1-af-lessons-ch5";
import { RELEASE1_AF_CH6_LESSONS } from "./content/release1-af-lessons-ch6";
import { RELEASE1_AF_CH7_LESSONS } from "./content/release1-af-lessons-ch7";
import { RELEASE1_AF_CH8_LESSONS } from "./content/release1-af-lessons-ch8";
import { RELEASE1_MIZAN_CH1_LESSONS } from "./content/release1-mizan-lessons-ch1";
import { RELEASE1_MIZAN_CH3_LESSONS } from "./content/release1-mizan-lessons-ch3";
import { RELEASE1_MIZAN_CH4_LESSONS } from "./content/release1-mizan-lessons-ch4";
import { RELEASE1_MIZAN_CH5_LESSONS } from "./content/release1-mizan-lessons-ch5";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  }),
});

async function main() {
  console.log("Release 1 — Arabic Foundations lesson production");

  // باب اول کی چار اسباق (ماڈیول ۱: تعارف و رسمِ خط)
  console.log("1) باب اول — تعارف و رسمِ خط (4 lessons)");
  await produceLessons(prisma, {
    bookSlug: "arabic-foundations",
    subjectSlug: "arabic-language",
    lessons: RELEASE1_AF_CH1_LESSONS,
    moduleByChapter: { 1: 1 }, // chapter 1 → module 1 (syllabus data file)
    workflowLabel: "ریلیز-۱ سبق سازی (بنیادی تعلیمِ عربی)",
  });

  // باب دوم کی چھ اسباق (ماڈیول ۱: تعارف و رسمِ خط — حروف و تلفظ)
  console.log("2) باب دوم — حروفِ تہجی اور تلفظ (6 lessons)");
  await produceLessons(prisma, {
    bookSlug: "arabic-foundations",
    subjectSlug: "arabic-language",
    lessons: RELEASE1_AF_CH2_LESSONS,
    moduleByChapter: { 2: 1 }, // chapter 2 → module 1 (syllabus data file)
    workflowLabel: "ریلیز-۱ سبق سازی (بنیادی تعلیمِ عربی)",
  });

  // باب سوم کی پانچ اسباق (ماڈیول ۲: قرات اور ذخیرۂ الفاظ)
  console.log("3) باب سوم — مہارتِ قرات (5 lessons)");
  await produceLessons(prisma, {
    bookSlug: "arabic-foundations",
    subjectSlug: "arabic-language",
    lessons: RELEASE1_AF_CH3_LESSONS,
    moduleByChapter: { 3: 2 }, // chapter 3 → module 2 (syllabus data file)
    workflowLabel: "ریلیز-۱ سبق سازی (بنیادی تعلیمِ عربی)",
  });

  // باب چہارم کی چھ اسباق (ماڈیول ۲: قرات اور ذخیرۂ الفاظ)
  console.log("4) باب چہارم — بنیادی ذخیرۂ الفاظ (6 lessons)");
  await produceLessons(prisma, {
    bookSlug: "arabic-foundations",
    subjectSlug: "arabic-language",
    lessons: RELEASE1_AF_CH4_LESSONS,
    moduleByChapter: { 4: 2 }, // chapter 4 → module 2 (syllabus data file)
    workflowLabel: "ریلیز-۱ سبق سازی (بنیادی تعلیمِ عربی)",
  });

  // باب پنجم کی چھ اسباق (ماڈیول ۳: جملہ سازی اور بنیادی ساخت)
  console.log("5) باب پنجم — جملہ سازی: اسمیہ، فعلیہ اور بنیادی ساخت (6 lessons)");
  await produceLessons(prisma, {
    bookSlug: "arabic-foundations",
    subjectSlug: "arabic-language",
    lessons: RELEASE1_AF_CH5_LESSONS,
    moduleByChapter: { 5: 3 }, // chapter 5 → module 3 (syllabus data file)
    workflowLabel: "ریلیز-۱ سبق سازی (بنیادی تعلیمِ عربی)",
  });

  // باب ششم کی چھ اسباق (ماڈیول ۳: جملہ سازی اور قواعد)
  console.log("6) باب ششم — بنیادی عربی قواعد: صرفی و نحوی تعارف (6 lessons)");
  await produceLessons(prisma, {
    bookSlug: "arabic-foundations",
    subjectSlug: "arabic-language",
    lessons: RELEASE1_AF_CH6_LESSONS,
    moduleByChapter: { 6: 3 }, // chapter 6 → module 3 (syllabus data file)
    workflowLabel: "ریلیز-۱ سبق سازی (بنیادی تعلیمِ عربی)",
  });

  // باب ہفتم کی پانچ اسباق (ماڈیول ۴: ابتدائی ترجمہ)
  console.log("7) باب ہفتم — ابتدائی ترجمہ: عربی سے اردو (5 lessons)");
  await produceLessons(prisma, {
    bookSlug: "arabic-foundations",
    subjectSlug: "arabic-language",
    lessons: RELEASE1_AF_CH7_LESSONS,
    moduleByChapter: { 7: 4 }, // chapter 7 → module 4 (syllabus data file)
    workflowLabel: "ریلیز-۱ سبق سازی (بنیادی تعلیمِ عربی)",
  });

  // باب ہشتم کی چار اسباق (ماڈیول ۴: ترجمہ اور جامع مشق) — کتاب کا اختتام
  console.log("8) باب ہشتم — جامع مشق و مراجعہ (4 lessons)");
  await produceLessons(prisma, {
    bookSlug: "arabic-foundations",
    subjectSlug: "arabic-language",
    lessons: RELEASE1_AF_CH8_LESSONS,
    moduleByChapter: { 8: 4 }, // chapter 8 → module 4 (syllabus data file: M4 = CH7+CH8)
    workflowLabel: "ریلیز-۱ سبق سازی (بنیادی تعلیمِ عربی)",
  });

  // میزان الصرف — باب اول کا آخری سبق (ماڈیول ۱: نظری تعارف — علمِ صرف اور کلمہ)
  console.log("9) میزان الصرف — باب اول کا اختتام: اقسامِ افعال (1 lesson)");
  await produceLessons(prisma, {
    bookSlug: "mizan-as-sarf",
    subjectSlug: "ilm-us-sarf",
    lessons: RELEASE1_MIZAN_CH1_LESSONS,
    moduleByChapter: { 1: 1 }, // MIZAN_MODULES: M1 = [CH1]
    workflowLabel: "ریلیز-۱ سبق سازی (میزان الصرف)",
  });

  // میزان الصرف باب سوم — تصریف کے قاعدے (ماڈیول ۲: تصریفِ افعال — صیغے، گردان اور قاعدے)
  console.log("10) میزان الصرف — باب سوم: مجہول، نفیات، تاکید اور نہی (6 lessons)");
  await produceLessons(prisma, {
    bookSlug: "mizan-as-sarf",
    subjectSlug: "ilm-us-sarf",
    lessons: RELEASE1_MIZAN_CH3_LESSONS,
    moduleByChapter: { 3: 2 }, // MIZAN_MODULES: M2 = [CH2, CH3]
    workflowLabel: "ریلیز-۱ سبق سازی (میزان الصرف)",
  });

  // میزان الصرف باب رابع — مشتقات (ماڈیول ۳: مشتقات — اسمِ فاعل تا اسمِ تفضیل)
  console.log("11) میزان الصرف — باب رابع: مشتقات (5 lessons)");
  await produceLessons(prisma, {
    bookSlug: "mizan-as-sarf",
    subjectSlug: "ilm-us-sarf",
    lessons: RELEASE1_MIZAN_CH4_LESSONS,
    moduleByChapter: { 4: 3 }, // MIZAN_MODULES: M3 = [CH4]
    workflowLabel: "ریلیز-۱ سبق سازی (میزان الصرف)",
  });

  // میزان الصرف باب پنجم — تشعیب و منشعب (ماڈیول ۴: جداولی مشق)
  console.log("12) میزان الصرف — باب پنجم: تشعیب و منشعب (4 lessons)");
  await produceLessons(prisma, {
    bookSlug: "mizan-as-sarf",
    subjectSlug: "ilm-us-sarf",
    lessons: RELEASE1_MIZAN_CH5_LESSONS,
    moduleByChapter: { 5: 4 }, // MIZAN_MODULES: M4 = [CH5]
    workflowLabel: "ریلیز-۱ سبق سازی (میزان الصرف)",
  });

  const publishedAf = await prisma.lesson.count({
    where: { publicationStatus: "PUBLISHED" },
  });
  console.log(`\ntotal published lessons (all books): ${publishedAf}`);
  console.log("Release 1 production run complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
