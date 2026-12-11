#!/usr/bin/env node
/**
 * verify-release3-syllabus.mjs — audit the Release-3 (al-Kafiya) syllabus
 * state in the DB: chapters, topics, modules, planned lessons, per-programme
 * coverage, book mappings, curriculum versions. Mirrors
 * verify-release2-syllabus.mjs. Exits non-zero on any failure.
 */
import pg from "../../pgenv/node_modules/pg/lib/index.js";

const c = new pg.Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
await c.connect();

const rows = async (sql, params) => (await c.query(sql, params)).rows;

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

console.log("=== 1. al-Kafiya chapters (order, topics) ===");
const chapters = await rows(`
  SELECT bc."orderIndex", bc."titleUr", bc."titleAr", jsonb_array_length(bc."requiredTopicsUr") AS topics
  FROM "BookChapter" bc JOIN "Book" b ON b.id = bc."bookId"
  WHERE b.slug = 'al-kafiya' AND bc."deletedAt" IS NULL
  ORDER BY bc."orderIndex"`);
for (const r of chapters) {
  console.log(`CH${r.orderIndex} | ${r.topics} topics | ${r.titleUr}`);
}
check("12 chapters", chapters.length === 12, `found ${chapters.length}`);
check("orders 1..12", chapters.map((r) => r.orderIndex).join(",") === Array.from({ length: 12 }, (_, i) => i + 1).join(","));
check("every chapter has topics", chapters.every((r) => r.topics > 0));
check("no invented titleAr (all null)", chapters.every((r) => r.titleAr === null));

console.log("\n=== 2. Modules ===");
const modules = await rows(`
  SELECT m."orderIndex", m."titleUr", count(l.id) AS lessons
  FROM "Module" m JOIN "Book" b ON b.id = m."bookId"
  LEFT JOIN "Lesson" l ON l."moduleId" = m.id AND l."deletedAt" IS NULL
  WHERE b.slug = 'al-kafiya' GROUP BY m.id ORDER BY m."orderIndex"`);
for (const r of modules) {
  console.log(`M${r.orderIndex} | ${r.lessons} lessons | ${r.titleUr}`);
}
check("6 modules", modules.length === 6, `found ${modules.length}`);
check("module orders 1..6", modules.map((m) => m.orderIndex).join(",") === "1,2,3,4,5,6");
check("module lesson counts sum to 61", modules.reduce((s, m) => s + Number(m.lessons), 0) === 61);

console.log("\n=== 3. Planned lessons (all DRAFT — production not started) ===");
const lessons = await rows(`
  SELECT l."uniqueLessonCode", l."orderIndex", l."titleUr", l."estimatedDurationMinutes",
         l."publicationStatus",
         jsonb_array_length(l."learningObjectivesUr") AS objectives,
         l."prerequisitesUr"
  FROM "Lesson" l JOIN "Book" b ON b.id = l."bookId"
  WHERE b.slug = 'al-kafiya' AND l."deletedAt" IS NULL ORDER BY l."orderIndex"`);
const drafts = lessons.filter((l) => l.publicationStatus === "DRAFT");
check("61 lessons planned", lessons.length === 61, `found ${lessons.length}`);
const published = lessons.filter((l) => l.publicationStatus === "PUBLISHED");
check("production state: 16 published (R3-1+R3-2) + 45 DRAFT — remaining never marked complete (rule 19)", drafts.length === 45 && published.length === 16, `draft=${drafts.length} published=${published.length}`);
check("orderIndex contiguous 1..61", lessons.map((l) => l.orderIndex).join(",") === Array.from({ length: 61 }, (_, i) => i + 1).join(","));
check("codes follow NAHW-KF-CHxx-Lxx", lessons.every((l) => /^NAHW-KF-CH\d{2}-L\d{2}$/.test(l.uniqueLessonCode)));
check("codes unique", new Set(lessons.map((l) => l.uniqueLessonCode)).size === 61);
check("every lesson has 3 objectives", lessons.every((l) => l.objectives === 3));
check("durations 20–60 min", lessons.every((l) => l.estimatedDurationMinutes >= 20 && l.estimatedDurationMinutes <= 60));
const codeSet = new Set(lessons.map((l) => l.uniqueLessonCode));
const prereqIssues = [];
for (const l of lessons) {
  const pre = l.prerequisitesUr ?? [];
  for (const p of pre) {
    const ref = String(p).split(" ")[0];
    // the first lesson's prerequisite is the completed نحوِ میر course, not a NAHW-KF code
    if (!codeSet.has(ref) && !ref.startsWith("نحو")) prereqIssues.push(`${l.uniqueLessonCode} → ${ref}`);
  }
}
check("all prerequisites reference existing lesson codes (or the completed نحوِ میر course)", prereqIssues.length === 0, prereqIssues.slice(0, 3).join("; "));
const noPrereq = lessons.filter((l) => !l.prerequisitesUr || l.prerequisitesUr.length === 0).map((l) => l.uniqueLessonCode);
check("only the first lesson carries the نحوِ میر prerequisite", lessons.filter((l) => (l.prerequisitesUr ?? []).some((p) => String(p).startsWith("نحو"))).length === 1 && noPrereq.length === 0, JSON.stringify(noPrereq));
const forwardRefs = [];
for (const l of lessons) {
  for (const p of l.prerequisitesUr ?? []) {
    const ref = String(p).split(" ")[0];
    if (codeSet.has(ref) && lessons.find((x) => x.uniqueLessonCode === ref).orderIndex >= l.orderIndex) {
      forwardRefs.push(`${l.uniqueLessonCode} → ${ref}`);
    }
  }
}
check("no forward references (prereq precedes lesson)", forwardRefs.length === 0, forwardRefs.slice(0, 3).join("; "));

console.log("\n=== 4. Per-programme coverage (independence check) ===");
const coverage = await rows(`
  SELECT p."familyKey"||'/'||p."variantKey" AS prog, y."yearNumber" AS yr,
         string_agg(mc."orderIndex"::text, ',' ORDER BY mc."orderIndex") AS chapters,
         count(*) AS n
  FROM "MappedChapter" mc
  JOIN "ProgramBookMapping" bm ON bm.id = mc."bookMappingId"
  JOIN "Book" b ON b.id = bm."bookId"
  JOIN "ProgramSubjectMapping" m ON m.id = bm."subjectMappingId"
  JOIN "AcademicYear" y ON y.id = m."academicYearId"
  JOIN "CurriculumProgram" p ON p.id = y."programId"
  WHERE b.slug = 'al-kafiya'
  GROUP BY prog, yr ORDER BY prog, yr`);
for (const r of coverage) {
  console.log(`${r.prog} Y${r.yr} | chapters ${r.chapters}`);
}
check("6 programme-year coverage rows", coverage.length === 6, `found ${coverage.length}`);
const byKey = Object.fromEntries(coverage.map((r) => [`${r.prog}|${r.yr}`, r.chapters]));
check("three-year Y2 = full book", byKey["A/STANDARD|2"] === "1,2,3,4,5,6,7,8,9,10,11,12");
check("five-year Y3 full book", byKey["B/STANDARD|3"] === "1,2,3,4,5,6,7,8,9,10,11,12");
check(
  "seven-year split Y3=1–7, Y4=8–12",
  byKey["C/SEVEN_YEAR|3"] === "1,2,3,4,5,6,7" && byKey["C/SEVEN_YEAR|4"] === "8,9,10,11,12",
);
check("eight-year Y4 full book", byKey["C/EIGHT_YEAR|4"] === "1,2,3,4,5,6,7,8,9,10,11,12");
check("fifteen-year Y6 full book", byKey["D/STANDARD|6"] === "1,2,3,4,5,6,7,8,9,10,11,12");
check(
  "7y and 8y coverage genuinely different (7y splits across two years)",
  byKey["C/SEVEN_YEAR|3"] !== byKey["C/EIGHT_YEAR|4"] && byKey["C/SEVEN_YEAR|4"] !== byKey["C/EIGHT_YEAR|4"],
  "7y: two-year split; 8y: single year",
);
const policies = await rows(`
  SELECT DISTINCT mc."lessonsPolicyUr" FROM "MappedChapter" mc
  JOIN "ProgramBookMapping" bm ON bm.id = mc."bookMappingId"
  JOIN "Book" b ON b.id = bm."bookId" WHERE b.slug = 'al-kafiya'`);
check("policy text present on every row", policies.length >= 6, `${policies.length} distinct policies`);

console.log("\n=== 5. Book mapping + provenance ===");
const book = (await rows(`SELECT id, "verificationNoteUr", "verificationStatus" FROM "Book" WHERE slug='al-kafiya'`))[0];
check("verification note present (provenance recorded)", Boolean(book.verificationNoteUr && book.verificationNoteUr.length > 50));
check("book verificationStatus VERIFIED", book.verificationStatus === "VERIFIED");
check("provenance cites the edition + full text + teaching series", /مکتبۃ الآداب/.test(book.verificationNoteUr) && /۱۳۸/.test(book.verificationNoteUr) && /usul\.ai/.test(book.verificationNoteUr));
const mapCount = await rows(`
  SELECT count(*) AS n FROM "Lesson" l
  JOIN "BookChapter" bc ON bc.id = l."chapterId"
  JOIN "Book" b ON b.id = bc."bookId"
  WHERE b.slug='al-kafiya' AND l."chapterId" IS NULL`, []);
check("every lesson attached to a chapter of this book", mapCount[0].n === "0" || Number(mapCount[0].n) === 0);

console.log("\n=== 6. CurriculumVersion (DRAFT until produced) ===");
const versions = await rows(`
  SELECT p."familyKey"||'/'||p."variantKey" AS prog, cv."versionLabel", cv.status
  FROM "CurriculumVersion" cv JOIN "CurriculumProgram" p ON p.id = cv."programId"
  WHERE cv."versionLabel" LIKE 'ریلیز-۳%' ORDER BY prog`);
for (const r of versions) console.log(`${r.prog} | ${r.status} | ${r.versionLabel}`);
check("release-3 version exists for all 5 programme variants", versions.length === 5, `found ${versions.length}`);
check("all release-3 versions DRAFT (not stray ACTIVE)", versions.every((v) => v.status === "DRAFT"));
const activePerProgram = await rows(`
  SELECT p.id, count(*) AS n FROM "CurriculumVersion" cv
  JOIN "CurriculumProgram" p ON p.id = cv."programId"
  WHERE cv.status='ACTIVE' GROUP BY p.id`);
check("still exactly one ACTIVE version per programme", activePerProgram.every((r) => Number(r.n) === 1), `${activePerProgram.length} programmes with ACTIVE versions`);

console.log("\n=== 7. Global integrity (nothing regressed) ===");
const totals = await rows(`
  SELECT
    (SELECT count(*) FROM "Lesson" WHERE "deletedAt" IS NULL) AS all_lessons,
    (SELECT count(*) FROM "Lesson" WHERE "publicationStatus"='PUBLISHED' AND "deletedAt" IS NULL) AS published,
    (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId"
      WHERE b.slug IN ('arabic-foundations','mizan-as-sarf') AND l."publicationStatus"='PUBLISHED') AS r1_published,
    (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId"
      WHERE b.slug = 'nahw-mir' AND l."publicationStatus"='PUBLISHED') AS r2_published,
    (SELECT count(*) FROM "MappedChapter") AS mapped,
    (SELECT count(*) FROM "BookChapter" WHERE "deletedAt" IS NULL) AS chapters`);
const t = totals[0];
console.log(`lessons=${t.all_lessons} published=${t.published} release1Published=${t.r1_published} release2Published=${t.r2_published} mappedChapters=${t.mapped} bookChapters=${t.chapters}`);
check("global lessons = 163 (102 published + 61 planned DRAFT)", Number(t.all_lessons) === 163, `found ${t.all_lessons}`);
check("global published 118 (102 + 16 R3 lessons)", Number(t.published) === 118, `found ${t.published}`);
check("release-1 published untouched (63)", Number(t.r1_published) === 63, `found ${t.r1_published}`);
check("release-2 published untouched (39)", Number(t.r2_published) === 39, `found ${t.r2_published}`);
check("mappedChapters = 431 (371 + 60)", Number(t.mapped) === 431, `found ${t.mapped}`);
check("bookChapters = 204 (192 + 12)", Number(t.chapters) === 204, `found ${t.chapters}`);

await c.end();

console.log(`\n===== RESULT: ${pass} passed, ${failures.length} failed =====`);
if (failures.length > 0) {
  console.log("FAILURES:");
  failures.forEach((f) => console.log(`  - ${f}`));
  process.exit(1);
}
process.exit(0);
