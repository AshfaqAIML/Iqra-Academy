#!/usr/bin/env node
/**
 * verify-release1-lessons.mjs — audit the produced Release-1 lessons
 * (Arabic Foundations + Mizan al-Sarf): per-topic coverage per chapter,
 * review/workflow records, block integrity, passage/translation pairing,
 * a passage-duplication regression check, and totals.
 * Run after produce-release1-lessons.ts.
 */
import pg from "../../pgenv/node_modules/pg/lib/index.js";

const c = new pg.Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
await c.connect();
const q = async (sql, params) => (await c.query(sql, params)).rows;

const BOOKS = [
  { slug: "arabic-foundations", label: "Arabic Foundations (بنیادی تعلیمِ عربی)" },
  { slug: "mizan-as-sarf", label: "Mizan al-Sarf (میزان الصرف)" },
];

let totalMissing = 0;

console.log("=== 1. Required topics NOT yet covered (per chapter, per book) ===");
for (const book of BOOKS) {
  console.log(`--- ${book.label} ---`);
  const chapters = await q(`
    SELECT bc.id, bc."orderIndex" AS ch, bc."titleUr", bc."requiredTopicsUr"
    FROM "BookChapter" bc JOIN "Book" b ON b.id = bc."bookId"
    WHERE b.slug = $1 ORDER BY bc."orderIndex"`, [book.slug]);
  for (const ch of chapters) {
    const lessons = await q(`
      SELECT l."coveredTopicsUr" FROM "Lesson" l
      WHERE l."chapterId" = $1 AND l."publicationStatus" = 'PUBLISHED'`, [ch.id]);
    const covered = new Set(lessons.flatMap((l) => l.coveredTopicsUr || []));
    const missing = (ch.requiredTopicsUr || []).filter((t) => !covered.has(t));
    totalMissing += missing.length;
    const state = missing.length === 0 ? "COMPLETE" : `${missing.length} uncovered`;
    console.log(`CH${ch.ch} [${state}]: ${ch.titleUr}`);
    for (const m of missing) console.log(`     - ${m}`);
  }
}

console.log("\n=== 2. Produced lessons — status, reviews, blocks ===");
for (const book of BOOKS) {
  console.log(`--- ${book.label} ---`);
  for (const r of await q(`
    SELECT l."uniqueLessonCode", l."publicationStatus" AS pub, l."academicReviewStatus" AS acad,
           l."languageReviewStatus" AS lang,
           (SELECT count(*) FROM "LessonBlock" lb WHERE lb."lessonId"=l.id) AS blocks,
           (SELECT count(*) FROM "ContentReview" cr WHERE cr."lessonId"=l.id) AS reviews,
           (SELECT count(*) FROM "ApprovalHistory" ah WHERE ah."lessonId"=l.id) AS chain,
           (SELECT count(*) FROM "LessonVersion" lv WHERE lv."lessonId"=l.id) AS versions
    FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId"
    WHERE b.slug=$1 ORDER BY l."uniqueLessonCode"`, [book.slug])) {
    console.log(`${r.uniqueLessonCode} | ${r.pub} | acad:${r.acad} lang:${r.lang} | blocks:${r.blocks} reviews:${r.reviews} chain:${r.chain} versions:${r.versions}`);
  }
}

console.log("\n=== 3. Arabic passages + Urdu translations ===");
const pairs = await q(`
  SELECT ap."textAr" IS NOT NULL AND ut.id IS NOT NULL AS paired, count(*) AS n
  FROM "ArabicPassage" ap LEFT JOIN "UrduTranslation" ut ON ut."arabicPassageId"=ap.id
  GROUP BY 1`);
for (const r of pairs) console.log(`paired=${r.paired}: ${r.n} passages`);

console.log("\n=== 3b. Passage-duplication regression check ===");
// Every lesson-linked ArabicPassage must be referenced by exactly one current
// LessonBlock; the count must equal the lesson's ARABIC_PASSAGE blocks. Before
// the refresh-safety fix in lesson-production.ts, each production run leaked a
// full fresh set of passages for every already-published lesson.
const dups = await q(`
  SELECT l."uniqueLessonCode",
         (SELECT count(*) FROM "ArabicPassage" ap WHERE ap."lessonId"=l.id) AS passages,
         (SELECT count(*) FROM "LessonBlock" lb WHERE lb."lessonId"=l.id AND lb.type='ARABIC_PASSAGE') AS passage_blocks
  FROM "Lesson" l
  WHERE EXISTS (SELECT 1 FROM "ArabicPassage" ap WHERE ap."lessonId"=l.id)
  ORDER BY l."uniqueLessonCode"`);
let dupProblems = 0;
for (const r of dups) {
  if (r.passages != r.passage_blocks) {
    dupProblems++;
    console.log(`DUPLICATE PASSAGES: ${r.uniqueLessonCode} — ${r.passages} passages vs ${r.passage_blocks} passage blocks`);
  }
}
console.log(
  dupProblems === 0
    ? `OK — ${dups.length} lessons with passages, no duplicates`
    : `${dupProblems} lesson(s) with duplicated passages`
);

console.log("\n=== 4. Totals ===");
const t = (await q(`
  SELECT
   (SELECT count(*) FROM "Lesson" WHERE "publicationStatus"='PUBLISHED') AS published_total,
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='arabic-foundations') AS af_total,
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='arabic-foundations' AND l."publicationStatus"='DRAFT') AS af_draft,
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='mizan-as-sarf') AS mizan_total,
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='mizan-as-sarf' AND l."publicationStatus"='DRAFT') AS mizan_draft`))[0];
console.log(t);

await c.end();
if (dupProblems > 0) {
  console.error(`\nFAIL: ${dupProblems} lesson(s) with duplicated passages — run scripts/fix-passage-duplicates.mjs and re-check the engine.`);
  process.exit(1);
}
if (totalMissing > 0) {
  console.log(`\nNOTE: ${totalMissing} topic(s) uncovered — these chapters await future batches.`);
} else {
  console.log("\nAll produced chapters have FULL topic coverage.");
}
