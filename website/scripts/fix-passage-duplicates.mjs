// One-time integrity cleanup: removes ArabicPassage rows leaked by repeated
// production runs before the refresh-safety deleteMany was added to
// prisma/lesson-production.ts (every re-production created a fresh set of
// passages for each already-published lesson; UrduTranslation cascaded with
// them). Survivors: passages referenced by a current LessonBlock, plus any
// edition-linked rows (lessonId IS NULL, untouched).
//
// Invariants checked after cleanup:
//  - no lesson-linked passage is unreferenced by any block
//  - lesson-linked passages == ARABIC_PASSAGE blocks == their translations
import pg from "../../pgenv/node_modules/pg/lib/index.js";

const client = new pg.Client({
  connectionString:
    process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
});

const one = async (q) => (await client.query(q)).rows[0];

await client.connect();

const before = await one(`SELECT
  (SELECT count(*)::int FROM "ArabicPassage") AS passages,
  (SELECT count(*)::int FROM "UrduTranslation") AS translations,
  (SELECT count(*)::int FROM "ArabicPassage" WHERE "lessonId" IS NOT NULL) AS lesson_passages,
  (SELECT count(*)::int FROM "LessonBlock" WHERE type = 'ARABIC_PASSAGE') AS passage_blocks`);

const del = await client.query(`DELETE FROM "ArabicPassage" p
WHERE p."lessonId" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM "LessonBlock" b WHERE b."arabicPassageId" = p.id)`);

const after = await one(`SELECT
  (SELECT count(*)::int FROM "ArabicPassage") AS passages,
  (SELECT count(*)::int FROM "UrduTranslation") AS translations,
  (SELECT count(*)::int FROM "ArabicPassage" WHERE "lessonId" IS NOT NULL) AS lesson_passages,
  (SELECT count(*)::int FROM "LessonBlock" WHERE type = 'ARABIC_PASSAGE') AS passage_blocks,
  (SELECT count(*)::int FROM "ArabicPassage" p
     JOIN "UrduTranslation" t ON t."arabicPassageId" = p.id
   WHERE p."lessonId" IS NOT NULL) AS lesson_pairings`);

console.log(`deleted ${del.rowCount} stale passages (translations cascaded)`);
console.log(`passages:          ${before.passages} -> ${after.passages}`);
console.log(`translations:      ${before.translations} -> ${after.translations}`);
console.log(`lesson passages:   ${before.lesson_passages} -> ${after.lesson_passages}`);
console.log(`passage blocks:    ${after.passage_blocks}`);

const problems = [];
if (after.lesson_passages !== after.passage_blocks)
  problems.push(`lesson passages (${after.lesson_passages}) != ARABIC_PASSAGE blocks (${after.passage_blocks})`);
if (after.lesson_pairings !== after.passage_blocks)
  problems.push(`paired translations (${after.lesson_pairings}) != ARABIC_PASSAGE blocks (${after.passage_blocks})`);
if (problems.length) {
  console.error("CLEANUP INCOMPLETE:", problems.join("; "));
  process.exit(1);
}
console.log("CLEANUP OK — no duplicated lesson passages remain");
await client.end();
