/**
 * Year 03 — lesson content staging through the shared Prompt-12 engine:
 * two courses, 57 lessons total; saved as DRAFT pending qualified review.
 *
 *   1. Mukhtasar al-Quduri (فقہِ حنفی, selected Buyu' + Nikah kitab):
 *      chapters 1–10, 47 lessons.
 *   2. Usul al-Shashi (اصولِ فقہ): chapters 1–2, 10 lessons.
 *
 * Integrity: every Arabic passage in the typed sources carries its own
 * attribution header (digital pagination matched to print where verified,
 * commentary citations, honest pending-review labels). Those wording and
 * provenance choices are preserved verbatim. The runner stages metadata,
 * blocks and LessonVersion snapshots only. It explicitly disables automatic
 * review/publication so that no platform-admin or structural check is
 * represented as qualified scholarly approval. Lessons remain DRAFT until
 * the independent Hanafi scholarly and language review is completed.
 *
 * Idempotent: safe to re-run (upserts by code; re-runs only refresh content).
 *
 * Prerequisites: populate-year03-syllabus.ts must have been run first
 * (creates the teaching chapter rows + DRAFT lesson rows).
 *
 * Run: npx tsx prisma/produce-year03-lessons.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { produceLessons } from "./lesson-production";
import { MUKHTASAR_QUDURI_CH01_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch1";
import { MUKHTASAR_QUDURI_CH02_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch2";
import { MUKHTASAR_QUDURI_CH03_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch3";
import { MUKHTASAR_QUDURI_CH04_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch4";
import { MUKHTASAR_QUDURI_CH05_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch5";
import { MUKHTASAR_QUDURI_CH06_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch6";
import { MUKHTASAR_QUDURI_CH07_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch7";
import { MUKHTASAR_QUDURI_CH08_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch8";
import { MUKHTASAR_QUDURI_CH09_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch9";
import { MUKHTASAR_QUDURI_CH10_LESSONS } from "./content/year03-mukhtasar-quduri-lessons-ch10";
import { USUL_AL_SHASHI_CH01_LESSONS } from "./content/year03-usul-al-shashi-lessons-ch1";
import { USUL_AL_SHASHI_CH02_LESSONS } from "./content/year03-usul-al-shashi-lessons-ch2";
import { QUDURI_MODULES, SHASHI_MODULES } from "./content/year03-syllabus";

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Set the intended development database explicitly before running Year-03 lesson production.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

/** The typed lesson files use teaching-chapter numbers 1–10; the Quduri
 *  teaching rows live at DB orderIndex 101–110 (separate series from the
 *  M11 kitab inventory 1–60), so the engine's chapter lookup must be
 *  remapped for that book. produceLessons resolves chapters by
 *  bookId_orderIndex, so we translate the chapter field here. */
function withDbChapter<T extends { chapter: number }>(lessons: T[], offset: number): T[] {
  return lessons.map((l) => ({ ...l, chapter: l.chapter + offset }));
}

async function main() {
  console.log("Year 03 — draft staging run (Mukhtasar al-Quduri 47 + Usul al-Shashi 10)");

  /* ---------- 1. Mukhtasar al-Quduri: chapters 1–10 ---------- */
  console.log("1) Mukhtasar al-Quduri — stage 47 lessons as DRAFT (no auto-approval)");
  const moduleByChapterQd: Record<number, number> = {};
  for (const m of QUDURI_MODULES) for (const c of m.chapters) moduleByChapterQd[c] = m.order;
  await produceLessons(prisma, {
    bookSlug: "mukhtasar-al-quduri",
    subjectSlug: "hanafi-fiqh",
    lessons: withDbChapter(
      [
        ...MUKHTASAR_QUDURI_CH01_LESSONS,
        ...MUKHTASAR_QUDURI_CH02_LESSONS,
        ...MUKHTASAR_QUDURI_CH03_LESSONS,
        ...MUKHTASAR_QUDURI_CH04_LESSONS,
        ...MUKHTASAR_QUDURI_CH05_LESSONS,
        ...MUKHTASAR_QUDURI_CH06_LESSONS,
        ...MUKHTASAR_QUDURI_CH07_LESSONS,
        ...MUKHTASAR_QUDURI_CH08_LESSONS,
        ...MUKHTASAR_QUDURI_CH09_LESSONS,
        ...MUKHTASAR_QUDURI_CH10_LESSONS,
      ],
      100, // teaching series base (kitab inventory preserved at 1–60)
    ),
    moduleByChapter: Object.fromEntries(
      Object.entries(moduleByChapterQd).map(([k, v]) => [Number(k) + 100, v]),
    ),
    workflowLabel: "سالِ ۳ سبق سازی — مختصر القدوری منتخب ابواب",
    publish: false,
  });

  /* ---------- 2. Usul al-Shashi: chapters 1–2 ---------- */
  console.log("2) Usul al-Shashi — stage 10 lessons as DRAFT (no auto-approval)");
  const moduleByChapterSh: Record<number, number> = {};
  for (const m of SHASHI_MODULES) for (const c of m.chapters) moduleByChapterSh[c] = m.order;
  await produceLessons(prisma, {
    bookSlug: "usul-al-shashi",
    subjectSlug: "usul-ul-fiqh",
    lessons: [
      ...USUL_AL_SHASHI_CH01_LESSONS,
      ...USUL_AL_SHASHI_CH02_LESSONS,
    ],
    moduleByChapter: moduleByChapterSh,
    workflowLabel: "سالِ ۳ سبق سازی — اصول الشاشی باب ۱–۲",
    publish: false,
  });

  /* ---------- 3. honest batch summary ---------- */
  const quduri = await prisma.book.findUnique({ where: { slug: "mukhtasar-al-quduri" } });
  const shashi = await prisma.book.findUnique({ where: { slug: "usul-al-shashi" } });
  for (const [name, book] of [
    ["mukhtasar-al-quduri", quduri],
    ["usul-al-shashi", shashi],
  ] as const) {
    if (!book) throw new Error(`${name} missing`);
    const published = await prisma.lesson.count({
      where: { bookId: book.id, publicationStatus: "PUBLISHED" },
    });
    const draft = await prisma.lesson.count({
      where: { bookId: book.id, publicationStatus: "DRAFT" },
    });
    console.log(`summary: ${name} published=${published}, remaining DRAFT=${draft}`);
  }
  const expected: Record<string, number> = { "mukhtasar-al-quduri": 47, "usul-al-shashi": 10 };
  for (const [slug, want] of Object.entries(expected)) {
    const b = await prisma.book.findUnique({ where: { slug } });
    const [draft, published] = await Promise.all([
      prisma.lesson.count({ where: { bookId: b!.id, publicationStatus: "DRAFT" } }),
      prisma.lesson.count({ where: { bookId: b!.id, publicationStatus: "PUBLISHED" } }),
    ]);
    if (draft !== want || published !== 0) {
      throw new Error(`${slug}: expected ${want} DRAFT and 0 PUBLISHED, got draft=${draft}, published=${published}`);
    }
  }
  console.log("Year 03 lesson content staged successfully as DRAFT; qualified review and publication remain pending.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
