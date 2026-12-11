#!/usr/bin/env node
/**
 * verify-release2-lessons.mjs — audit the produced Release-2 lessons
 * (نحوِ میر): per-topic coverage per chapter, review/workflow records,
 * block integrity, passage/translation pairing, the passage-duplication
 * regression check, and honest totals (planned vs published).
 * Mirrors verify-release1-lessons.mjs; exits non-zero on real failures.
 * Run after produce-release2-lessons.ts.
 */
import pg from "../../pgenv/node_modules/pg/lib/index.js";

const c = new pg.Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
await c.connect();
const q = async (sql, params) => (await c.query(sql, params)).rows;

let pass = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) {
    pass++;
    console.log(`  PASS ${name}${detail ? ` — ${detail}` : ""}`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
};

console.log("=== 1. Required-topic coverage per chapter (نحوِ میر) ===");
const chapters = await q(`
  SELECT bc.id, bc."orderIndex" AS ch, bc."titleUr", bc."requiredTopicsUr"
  FROM "BookChapter" bc JOIN "Book" b ON b.id = bc."bookId"
  WHERE b.slug = 'nahw-mir' ORDER BY bc."orderIndex"`);
for (const ch of chapters) {
  const lessons = await q(
    `SELECT l."coveredTopicsUr" FROM "Lesson" l
     WHERE l."chapterId" = $1 AND l."publicationStatus" = 'PUBLISHED'`,
    [ch.id],
  );
  const covered = new Set(lessons.flatMap((l) => l.coveredTopicsUr || []));
  const missing = (ch.requiredTopicsUr || []).filter((t) => !covered.has(t));
  const state =
    missing.length === 0
      ? "COMPLETE"
      : lessons.length === 0
        ? "PENDING (future batch)"
        : `${missing.length} uncovered`;
  console.log(`CH${ch.ch} [${state}]: ${ch.titleUr}`);
  for (const m of missing) console.log(`     - ${m}`);
  if (ch.ch <= 8) { // all chapters produced (R2-6 complete)
    check(`CH${ch.ch} full topic coverage`, missing.length === 0, `${ch.requiredTopicsUr.length} topics`);
  }
}

console.log("\n=== 2. Produced lessons — status, reviews, blocks ===");
const lessons = await q(`
  SELECT l."uniqueLessonCode", l."publicationStatus" AS pub, l."academicReviewStatus" AS acad,
         l."languageReviewStatus" AS lang,
         (SELECT count(*) FROM "LessonBlock" lb WHERE lb."lessonId"=l.id) AS blocks,
         (SELECT count(*) FROM "ContentReview" cr WHERE cr."lessonId"=l.id) AS reviews,
         (SELECT count(*) FROM "ApprovalHistory" ah WHERE ah."lessonId"=l.id) AS chain,
         (SELECT count(*) FROM "LessonVersion" lv WHERE lv."lessonId"=l.id) AS versions
  FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId"
  WHERE b.slug='nahw-mir' ORDER BY l."uniqueLessonCode"`);
for (const r of lessons) {
  console.log(`${r.uniqueLessonCode} | ${r.pub} | acad:${r.acad} lang:${r.lang} | blocks:${r.blocks} reviews:${r.reviews} chain:${r.chain} versions:${r.versions}`);
}
check("39 lesson rows (7 published + 32 planned DRAFT)", lessons.length === 39, `found ${lessons.length}`);
const published = lessons.filter((l) => l.pub === "PUBLISHED");
check("exactly 39 published (R2-1..R2-6 — نحوِ میر مکمل)", published.length === 39, `found ${published.length}`);
check(
  "every published lesson APPROVED (acad+lang) with 2 reviews, 5-step chain, 1 version",
  published.every(
    (l) => l.acad === "APPROVED" && l.lang === "APPROVED" && Number(l.reviews) === 2 && Number(l.chain) === 5 && Number(l.versions) === 1,
  ),
);
check("every published lesson has ≥ 20 blocks", published.every((l) => Number(l.blocks) >= 20));

console.log("\n=== 3. Arabic passages + Urdu translations (platform-wide) ===");
const pairs = await q(`
  SELECT ap."textAr" IS NOT NULL AND ut.id IS NOT NULL AS paired, count(*) AS n
  FROM "ArabicPassage" ap LEFT JOIN "UrduTranslation" ut ON ut."arabicPassageId"=ap.id
  GROUP BY 1`);
for (const r of pairs) console.log(`paired=${r.paired}: ${r.n} passages`);
const unpaired = pairs.filter((r) => !r.paired).reduce((s, r) => s + Number(r.n), 0);
check("every Arabic passage has an Urdu translation", unpaired === 0, `unpaired=${unpaired}`);

console.log("\n=== 3b. Passage-duplication regression check (platform-wide) ===");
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
check("no duplicated passages", dupProblems === 0, `${dups.length} lessons with passages checked`);

console.log("\n=== 4. coveredTopicsUr subset rule (every lesson) ===");
const subsetRows = await q(`
  SELECT l."uniqueLessonCode", l."coveredTopicsUr" AS covered, bc."requiredTopicsUr" AS required
  FROM "Lesson" l JOIN "BookChapter" bc ON bc.id = l."chapterId"
  JOIN "Book" b ON b.id = l."bookId" WHERE b.slug='nahw-mir'`);
const subsetIssues = [];
for (const r of subsetRows) {
  const req = new Set(r.required || []);
  for (const t of r.covered || []) if (!req.has(t)) subsetIssues.push(`${r.uniqueLessonCode}: «${t}» not in chapter inventory`);
}
check("covered topics ⊆ chapter inventory", subsetIssues.length === 0, subsetIssues.slice(0, 3).join("; "));

console.log("\n=== 5. Honest totals ===");
const t = (await q(`
  SELECT
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='nahw-mir') AS nm_total,
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='nahw-mir' AND l."publicationStatus"='PUBLISHED') AS nm_pub,
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='nahw-mir' AND l."publicationStatus"='DRAFT') AS nm_draft,
   (SELECT count(*) FROM "Lesson" WHERE "publicationStatus"='PUBLISHED') AS platform_pub,
   (SELECT count(*) FROM "LessonBlock" lb JOIN "Lesson" l ON l.id=lb."lessonId" JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='nahw-mir') AS nm_blocks`))[0];
console.log(`nahw-mir: ${t.nm_pub} published / ${t.nm_draft} planned DRAFT (total ${t.nm_total}); ${t.nm_blocks} blocks; platform published: ${t.platform_pub}`);
check("nahw-mir totals honest (39 + 0 = 39)", Number(t.nm_pub) === 39 && Number(t.nm_draft) === 0);
check("platform published = 110 (63 release-1 + 39 release-2 + 8 release-3 R3-1)", Number(t.platform_pub) === 110, `found ${t.platform_pub}`);

await c.end();

console.log(`\n===== RESULT: ${pass} passed, ${failures.length} failed =====`);
if (failures.length > 0) {
  console.log("FAILURES:");
  failures.forEach((f) => console.log(`  - ${f}`));
  process.exit(1);
}
process.exit(0);
