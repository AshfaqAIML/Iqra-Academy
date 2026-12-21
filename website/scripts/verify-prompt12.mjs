// verify-prompt12.mjs — Prompt 12 verification (production engine + content)
import pg from "../../pgenv/node_modules/pg/lib/index.js";

const client = new pg.Client({
  host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy",
});

const q = async (label, sql) => {
  const r = await client.query(sql);
  console.log(`\n== ${label} ==`);
  for (const row of r.rows) console.log(JSON.stringify(row));
  return r.rows;
};

let failures = 0;
const check = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"} — ${name}${detail ? ` (${detail})` : ""}`);
  if (!cond) failures += 1;
};

await client.connect();

// 1. new columns exist
const cols = await client.query(`
  SELECT column_name FROM information_schema.columns
  WHERE table_name IN ('BookChapter','Lesson') AND column_name IN ('requiredTopicsUr','coveredTopicsUr')`);
check("migration: both columns exist", cols.rows.length === 2, cols.rows.map((r) => r.column_name).join(","));

// 2. chapter topic maps
const maps = await q("chapter topic maps", `
  SELECT "orderIndex", "titleUr",
         jsonb_array_length("requiredTopicsUr") AS required
  FROM "BookChapter" bc WHERE bc."bookId"=(SELECT id FROM "Book" WHERE slug='mizan-as-sarf')
  ORDER BY "orderIndex"`);
check("CH1 topics mapped", maps[0].required === 5, String(maps[0].required));
check("CH2 topics mapped", maps[1].required === 15, String(maps[1].required));
check("CH3 topics mapped (honest NOT_STARTED)", maps[2].required === 4, String(maps[2].required));

// 3. lessons produced with coverage
const lessons = await q("CH2 lessons", `
  SELECT l."uniqueLessonCode", l."publicationStatus", l."academicReviewStatus", l."languageReviewStatus",
         (SELECT COUNT(*) FROM "LessonBlock" lb WHERE lb."lessonId"=l.id) AS blocks,
         jsonb_array_length(l."coveredTopicsUr") AS covered
  FROM "Lesson" l
  WHERE l."uniqueLessonCode" LIKE 'SARF-MZ-CH02-%' ORDER BY l."orderIndex"`);
check("3 CH2 lessons published", lessons.length === 3 && lessons.every((l) => l.publicationStatus === "PUBLISHED"));
check("CH2 lessons have 25+ blocks each", lessons.every((l) => Number(l.blocks) >= 25), lessons.map((l) => l.blocks).join(","));
check("CH2 lessons carry topic coverage", lessons.every((l) => Number(l.covered) >= 6), lessons.map((l) => l.covered).join(","));

// 4. exercise taxonomy present in block data
const ex = await q("exercise types per lesson", `
  SELECT l."uniqueLessonCode", lb.data->>'exerciseType' AS type, COUNT(*) AS n
  FROM "LessonBlock" lb JOIN "Lesson" l ON l.id=lb."lessonId"
  WHERE lb.type='EXERCISE' AND l."uniqueLessonCode" LIKE 'SARF-MZ-CH02-%'
  GROUP BY 1,2 ORDER BY 1,2`);
const byLesson = {};
for (const row of ex) (byLesson[row["uniqueLessonCode"]] ??= []).push(row.type);
for (const [code, types] of Object.entries(byLesson)) {
  const unique = new Set(types);
  check(`${code}: 8+ exercises`, types.length >= 8, String(types.length));
  check(`${code}: 7 distinct exercise categories (incl. MCQ + ANSWER_KEY)`, unique.size >= 7, String(unique.size));
  check(`${code}: MULTIPLE_CHOICE with options`, ex.some((r) => r["uniqueLessonCode"] === code && r.type === "MULTIPLE_CHOICE"));
}
const mcq = await client.query(`
  SELECT lb.data->'options' AS opts, lb.data->>'answerIndex' AS idx
  FROM "LessonBlock" lb WHERE lb.type='EXERCISE' AND lb.data->>'exerciseType'='MULTIPLE_CHOICE' LIMIT 3`);
check("MCQ blocks carry options + answerIndex", mcq.rows.length >= 3 && mcq.rows.every((r) => Array.isArray(r.opts) && r.idx));

// 5. section keys — required sections present in new lessons
const secs = await q("sections present per new lesson", `
  SELECT l."uniqueLessonCode", array_agg(DISTINCT lb."sectionKey") AS sections
  FROM "LessonBlock" lb JOIN "Lesson" l ON l.id=lb."lessonId"
  WHERE l."uniqueLessonCode" LIKE 'SARF-MZ-CH02-%'
  GROUP BY 1 ORDER BY 1`);
const REQUIRED = ["INTRODUCTION", "EXPLANATION", "SUMMARY", "EXERCISES", "REFERENCES"];
for (const row of secs) {
  const present = new Set(row.sections);
  const missing = REQUIRED.filter((s) => !present.has(s));
  check(`${row["uniqueLessonCode"]}: all required sections`, missing.length === 0, missing.join(",") || "none missing");
}

// 6. Arabic↔Urdu pairing integrity
const pairing = await client.query(`
  SELECT lb."lessonId", COUNT(*) AS orphan
  FROM "LessonBlock" lb
  WHERE lb.type='URDU_TRANSLATION' AND lb."arabicPassageId" IS NULL
    AND lb."lessonId" IN (SELECT id FROM "Lesson" WHERE "uniqueLessonCode" LIKE 'SARF-MZ-CH02-%')
  GROUP BY 1`);
check("no orphan Urdu translations", pairing.rows.length === 0);

// 7. version snapshots + review workflow records
const versions = await client.query(`
  SELECT COUNT(*) AS n FROM "LessonVersion" lv
  JOIN "Lesson" l ON l.id=lv."lessonId" WHERE l."uniqueLessonCode" LIKE 'SARF-MZ-CH02-%'`);
check("version snapshots written", Number(versions.rows[0].n) === 3);
const reviews = await client.query(`
  SELECT COUNT(*) AS n FROM "ContentReview" cr
  JOIN "Lesson" l ON l.id=cr."lessonId" WHERE l."uniqueLessonCode" LIKE 'SARF-MZ-CH02-%'`);
check("review records (ACADEMIC + LANGUAGE_UR) written", Number(reviews.rows[0].n) === 6);
const approvals = await client.query(`
  SELECT COUNT(*) AS n FROM "ApprovalHistory" ah
  JOIN "Lesson" l ON l.id=ah."lessonId" WHERE l."uniqueLessonCode" LIKE 'SARF-MZ-CH02-%'`);
check("full approval chain (5 states × 3 lessons)", Number(approvals.rows[0].n) === 15);

// 8. CH1 covered topics backfilled
const ch1 = await client.query(`
  SELECT "uniqueLessonCode", jsonb_array_length("coveredTopicsUr") AS covered
  FROM "Lesson" WHERE "uniqueLessonCode" LIKE 'SARF-MZ-CH01-%'`);
check("CH1 lessons coverage backfilled", ch1.rows.length === 2 && ch1.rows.every((r) => Number(r.covered) >= 2));

// 9. computed chapter status (Part 7 derivation)
const coverage = await q("chapter topic coverage (computed)", `
  SELECT bc."orderIndex",
    (SELECT jsonb_array_length(bc."requiredTopicsUr")) AS required,
    (SELECT COUNT(*) FROM jsonb_array_elements_text(bc."requiredTopicsUr") t
     WHERE EXISTS (
       SELECT 1 FROM "Lesson" l
       WHERE l."chapterId"=bc.id AND l."publicationStatus"='PUBLISHED'
         AND l."coveredTopicsUr" ? t.value)) AS covered
  FROM "BookChapter" bc
  WHERE bc."bookId"=(SELECT id FROM "Book" WHERE slug='mizan-as-sarf') ORDER BY 1`);
check("CH1 fully covered (5/5)", Number(coverage[0].covered) === 5, `${coverage[0].covered}/${coverage[0].required}`);
check("CH2 fully covered (15/15)", Number(coverage[1].covered) === 15, `${coverage[1].covered}/${coverage[1].required}`);
check("CH3 honestly NOT covered (0/4)", Number(coverage[2].covered) === 0, `${coverage[2].covered}/${coverage[2].required}`);

console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : failures + " CHECKS FAILED"}`);
await client.end();
process.exit(failures === 0 ? 0 : 1);
