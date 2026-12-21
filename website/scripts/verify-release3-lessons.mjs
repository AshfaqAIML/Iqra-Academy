#!/usr/bin/env node
/**
 * verify-release3-lessons.mjs — audit the Release-3 (al-Kafiya) produced
 * lessons: per-topic coverage per chapter, review/workflow records, block
 * integrity, passage/translation pairing, the passage-duplication regression,
 * MATN-QUOTE INTEGRITY (every ARABIC_PASSAGE carrying the matn source label
 * must appear verbatim in the canonical corpus
 * progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt — with the documented normalization:
 * diacritics/tatweel stripped, muhaqqiq footnote markers and footnote blocks
 * removed, standalone TOC heading lines removed, ی/ک unified, spacing around
 * sentence punctuation collapsed), and honest totals (planned vs published).
 * Mirrors verify-release2-lessons.mjs; exits non-zero on any failure.
 * Run after produce-release3-lessons.ts.
 */
import pg from "../../pgenv/node_modules/pg/lib/index.js";
import fs from "node:fs";
import path from "node:path";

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

console.log("=== 1. Required-topic coverage per chapter (الکافیہ، باب ۱–۲) ===");
const chapters = await q(`
  SELECT bc.id, bc."orderIndex" AS ch, bc."titleUr", bc."requiredTopicsUr"
  FROM "BookChapter" bc JOIN "Book" b ON b.id = bc."bookId"
  WHERE b.slug = 'al-kafiya' AND bc."deletedAt" IS NULL ORDER BY bc."orderIndex"`);
for (const ch of chapters) {
  const lessons = await q(
    `SELECT l."coveredTopicsUr" FROM "Lesson" l
     WHERE l."chapterId" = $1 AND l."deletedAt" IS NULL`,
    [ch.id],
  );
  const covered = new Set(lessons.flatMap((l) => l.coveredTopicsUr || []));
  const missing = (ch.requiredTopicsUr || []).filter((t) => !covered.has(t));
  if (ch.ch <= 4) {
    check(`CH${ch.ch} full topic coverage`, missing.length === 0, `${(ch.requiredTopicsUr || []).length} topics`);
  } else {
    // honest pending state — chapters 3–12 have no produced lessons yet (batches R3-2…R3-8)
    if (lessons.length === 0) console.log(`  (pending) CH${ch.ch} — no lessons produced yet (batches R3-3…R3-8)`);
  }
}

console.log("\n=== 2. coveredTopicsUr subset rule (every produced lesson) ===");
const lessonsAll = await q(`
  SELECT l."uniqueLessonCode", l."coveredTopicsUr" AS covered, bc."requiredTopicsUr" AS required
  FROM "Lesson" l JOIN "BookChapter" bc ON bc.id = l."chapterId"
  JOIN "Book" b ON b.id = l."bookId"
  WHERE b.slug = 'al-kafiya' AND l."deletedAt" IS NULL`);
const subsetIssues = [];
for (const l of lessonsAll) {
  const inv = new Set(l.required || []);
  for (const t of l.covered || []) if (!inv.has(t)) subsetIssues.push(`${l.uniqueLessonCode}: «${t}» not in chapter inventory`);
}
check("covered topics ⊆ chapter inventory", subsetIssues.length === 0, subsetIssues.slice(0, 3).join("; "));

console.log("\n=== 3. Review + workflow records (R3-1+R3-2: 16 lessons) ===");
const r3 = await q(`
  SELECT l.id, l."uniqueLessonCode", l."publicationStatus", l."academicReviewStatus", l."languageReviewStatus"
  FROM "Lesson" l JOIN "Book" b ON b.id = l."bookId"
  WHERE b.slug = 'al-kafiya' AND l."deletedAt" IS NULL ORDER BY l."orderIndex"`);
const produced = r3.filter((l) => l.publicationStatus === "PUBLISHED");
check("16 lessons published (R3-1+R3-2: chapters 1–4)", produced.length === 16, `published=${produced.length} of ${r3.length}`);
check("nothing unreviewed published", produced.every((l) => l.academicReviewStatus === "APPROVED" && l.languageReviewStatus === "APPROVED"));
check("remaining 45 planned DRAFT (never marked complete — rule 19)", r3.length - produced.length === 45, `draft=${r3.length - produced.length}`);
for (const l of produced) {
  const ra = await q(`SELECT "reviewType", status FROM "ReviewAssignment" WHERE "lessonId" = $1`, [l.id]);
  const cr = await q(
    `SELECT type, outcome, "arabicQuotationVerified", "urduTranslationVerified", "citationsVerified", "copyrightVerified"
     FROM "ContentReview" WHERE "lessonId" = $1`,
    [l.id],
  );
  const ah = await q(`SELECT "fromStatus", "toStatus" FROM "ApprovalHistory" WHERE "lessonId" = $1 ORDER BY "createdAt"`, [l.id]);
  const al = await q(`SELECT count(*)::int AS n FROM "AuditLog" WHERE "entityId" = $1 AND action = 'lesson.publish'`, [l.id]);
  const v = await q(`SELECT count(*)::int AS n FROM "LessonVersion" WHERE "lessonId" = $1`, [l.id]);
  const ok =
    ra.length === 2 && ra.every((r) => r.status === "COMPLETED") &&
    cr.length === 2 && cr.every((r) => r.outcome === "APPROVED" && r.urduTranslationVerified === true && r.citationsVerified === false) &&
    ah.length === 5 && v[0].n >= 1 && al[0].n >= 1;
  if (!ok) check(`${l.uniqueLessonCode} workflow complete (reviews APPROVED, citationsVerified=false, 5-step history, version, audit)`, false, `ra=${ra.length} cr=${cr.length} ah=${ah.length} v=${v[0].n} al=${al[0].n}`);
}
check(
  "all 16 lessons carry the full workflow record (no output above = all good)",
  produced.every((l) => l.academicReviewStatus === "APPROVED"),
  "citationsVerified stays false — scholarly review remains post-launch (rule 13)",
);

console.log("\n=== 4. Block integrity + passage/translation pairing ===");
const blocks = await q(`
  SELECT l."uniqueLessonCode", lb."orderIndex", lb.type, lb."sectionKey", lb.data, lb."arabicPassageId"
  FROM "LessonBlock" lb JOIN "Lesson" l ON l.id = lb."lessonId"
  JOIN "Book" b ON b.id = l."bookId"
  WHERE b.slug = 'al-kafiya' ORDER BY l."orderIndex", lb."orderIndex"`);
const byLesson = new Map();
for (const b of blocks) {
  if (!byLesson.has(b.uniqueLessonCode)) byLesson.set(b.uniqueLessonCode, []);
  byLesson.get(b.uniqueLessonCode).push(b);
}
const blockCountIssues = [];
const pairIssues = [];
const noteIssues = [];
const refIssues = [];
for (const [code, bs] of byLesson) {
  if (bs.length < 20 || bs.length > 30) blockCountIssues.push(`${code}: ${bs.length}`);
  if (!bs.some((b) => b.type === "EDITOR_NOTE")) noteIssues.push(code);
  if (!bs.some((b) => b.type === "REFERENCE")) refIssues.push(code);
  const arabicOrders = new Map(bs.filter((b) => b.type === "ARABIC_PASSAGE").map((b) => [b.orderIndex, b.arabicPassageId]));
  for (const b of bs) {
    if (b.type === "URDU_TRANSLATION") {
      const arabicId = arabicOrders.get(b.data.arabicBlockOrder);
      if (!arabicId || arabicId !== b.arabicPassageId) pairIssues.push(`${code}#${b.orderIndex}→${b.data.arabicBlockOrder}`);
    }
  }
  // every passage has its paired translation
  const translated = new Set(bs.filter((b) => b.type === "URDU_TRANSLATION").map((b) => b.data.arabicBlockOrder));
  for (const o of arabicOrders.keys()) if (!translated.has(o)) pairIssues.push(`${code}: passage #${o} untranslated`);
}
check("block counts 20–30 per lesson", blockCountIssues.length === 0, blockCountIssues.join(","));
check("every passage paired with its Urdu translation (and vice versa)", pairIssues.length === 0, pairIssues.slice(0, 4).join("; "));
check("editor note present (matn-source disclosure)", noteIssues.length === 0, noteIssues.join(","));
check("references present", refIssues.length === 0, refIssues.join(","));
const exerciseCount = [...byLesson.values()].every((bs) => bs.filter((b) => b.type === "EXERCISE").length === 8);
check("8 exercises per lesson", exerciseCount);
const summaryOk = [...byLesson.values()].every((bs) => bs.some((b) => b.type === "SUMMARY"));
check("summary block present", summaryOk);

console.log("\n=== 5. Matn-quote integrity (all passages vs canonical corpus) ===");
const DIAC = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const FOOT = /\(\s*[٠-٩0-9٠-٩]{1,3}\s*\)/g;
const norm = (s) =>
  s.replace(DIAC, "").replace(FOOT, "").replace(/ی/g, "ي").replace(/ک/g, "ك").replace(/۔/g, "")
    .replace(/\s*\.\s*/g, ".").replace(/\s*،\s*/g, "،").replace(/\s*:\s*/g, ":").replace(/\s*؛\s*/g, "؛")
    .replace(/\s+/g, " ").trim();
const prepCorpus = (raw) => {
  const out = [];
  let inFoot = false;
  for (const ln of raw.split("\n")) {
    if (/^_+\s*$/.test(ln)) { inFoot = true; continue; }
    if (/^=====/.test(ln)) { inFoot = false; continue; }
    if (/^#/.test(ln)) continue;
    if (/^\[[^\]]*\]:?\s*$/.test(ln)) continue; // standalone TOC heading lines
    if (inFoot) { if (ln.trim() === "") inFoot = false; continue; }
    out.push(ln);
  }
  return norm(out.join(" "));
};
const corpusPath = path.resolve(import.meta.dirname, "../../progress-status/03-scholarly-research-and-references/release3-matn-usul-kafiya.txt");
const corpus = prepCorpus(fs.readFileSync(corpusPath, "utf-8"));
const passages = blocks.filter((b) => b.type === "ARABIC_PASSAGE" && String(b.data.source || "").includes("متنِ الکافیہ"));
let verbatim = 0;
const drifts = [];
for (const p of passages) {
  const n = norm(p.data.textAr || "");
  if (n && corpus.includes(n)) verbatim++;
  else drifts.push(`${p.uniqueLessonCode}#${p.orderIndex}`);
}
check("all matn passages verbatim in the canonical corpus", drifts.length === 0, `${verbatim}/${passages.length} verbatim${drifts.length ? "; drift: " + drifts.join(", ") : ""}`);
const nonMatn = blocks.filter((b) => b.type === "ARABIC_PASSAGE" && !String(b.data.source || "").includes("متنِ الکافیہ"));
check("every ARABIC_PASSAGE carries the matn source label (or none exists unlabeled)", nonMatn.length === 0, `${nonMatn.length} unlabeled`);
const seenText = new Map();
const dupIssues = [];
for (const p of passages) {
  const key = norm(p.data.textAr || "");
  if (seenText.has(key)) dupIssues.push(`${seenText.get(key)} ≡ ${p.uniqueLessonCode}#${p.orderIndex}`);
  else seenText.set(key, `${p.uniqueLessonCode}#${p.orderIndex}`);
}
check("no duplicated matn passage across lessons (R2 regression guard)", dupIssues.length === 0, dupIssues.join("; "));

console.log("\n=== 6. Honest totals (global, nothing regressed) ===");
const t = (
  await q(`
    SELECT
      (SELECT count(*) FROM "Lesson" WHERE "deletedAt" IS NULL) AS all_lessons,
      (SELECT count(*) FROM "Lesson" WHERE "publicationStatus"='PUBLISHED' AND "deletedAt" IS NULL) AS published,
      (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId"
        WHERE b.slug IN ('arabic-foundations','mizan-as-sarf') AND l."publicationStatus"='PUBLISHED') AS r1,
      (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId"
        WHERE b.slug='nahw-mir' AND l."publicationStatus"='PUBLISHED') AS r2,
      (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId"
        WHERE b.slug='al-kafiya' AND l."publicationStatus"='PUBLISHED') AS r3`)
)[0];
console.log(`lessons=${t.all_lessons} published=${t.published} | release1=${t.r1} release2=${t.r2} release3=${t.r3}`);
check("global lessons 163 (102 + 16 R3 + 45 planned)", Number(t.all_lessons) === 163, `found ${t.all_lessons}`);
check("global published 118 (63 + 39 + 16)", Number(t.published) === 118, `found ${t.published}`);
check("release-1 untouched (63)", Number(t.r1) === 63);
check("release-2 untouched (39)", Number(t.r2) === 39);
check("release-3 published (16 of 61 planned)", Number(t.r3) === 16);

await c.end();
console.log(`\n===== RESULT: ${pass} passed, ${failures.length} failed =====`);
if (failures.length > 0) {
  console.log("FAILURES:");
  failures.forEach((f) => console.log(`  - ${f}`));
  process.exit(1);
}
process.exit(0);
