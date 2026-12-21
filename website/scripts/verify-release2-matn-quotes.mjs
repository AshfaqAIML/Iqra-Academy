/**
 * Release 2 close-out audit — matn-quote integrity (rule 11:
 * never invent classical quotations).
 *
 * Every NAHW-NM lesson's ARABIC_PASSAGE block is classified by its own
 * source label:
 *  - MATN-sourced (source cites متنِ نحوِ میر): every sentence of the
 *    Arabic passage must anchor in the verbatim harvest
 *    (progress-status/03-scholarly-research-and-references/release2-matn-usul-pages-22-47.txt) — a sentence counts as
 *    anchored when at least one of its 4-word windows (after
 *    diacritic/orthography normalization) occurs verbatim in the harvest.
 *    Short connective fragments (<4 words) are checked as whole phrases.
 *  - ACADEMY-authored (تعلیمی متن): must NOT claim the matn as its source.
 *
 * Output: per-passage verdict + every unanchored sentence printed for
 * manual review. Suite passes when all matn passages anchor 100% and no
 * academy passage is mislabelled.
 *
 * Run: node scripts/verify-release2-matn-quotes.mjs   (postgres must be up)
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "/home/z/my-project/pgenv/node_modules/pg/lib/index.js";

const ROOT = join(import.meta.dirname, "..");
const HARVEST = join(ROOT, "..", "progress-status/03-scholarly-research-and-references/release2-matn-usul-full.txt"); // full book via the official usul.ai API (47 pages)

/* ---------- normalization ---------- */

const DIACRITICS = /[\u064B-\u0652\u0653-\u0655\u0670\u0640]/g; // harakat, small marks, dagger alif, tatweel
const PUNCT = /[۔،؛؟!«»()\[\]{}:.\-–—…*"']/g;

/** Reduce Arabic text to a comparable word array: strip diacritics and
 *  punctuation, unify orthography variants (hamza carriers, yeh/kaf/gaf
 *  codepoints, alif maqsura), drop pure footnote markers like (١). */
function normalizeWords(text) {
  return text
    .replace(DIACRITICS, "")
    .replace(/ٱ/g, "ا").replace(/أ/g, "ا").replace(/إ/g, "ا").replace(/آ/g, "ا")
    .replace(/[ىی]/g, "ي").replace(/[کك]/g, "ك").replace(/[گغ]/g, "غ")
    .replace(/[ھه]/g, "ه")
    .replace(PUNCT, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0 && !/^[٠-٩0-9]+$/.test(w));
}

/* ---------- harvest corpus ---------- */

const harvestRaw = readFileSync(HARVEST, "utf8");
const harvestCorpus = harvestRaw
  .split("\n")
  .filter((line) => !line.startsWith("=====") && !line.startsWith("#"))
  .join("\n");
const H_WORDS = normalizeWords(harvestCorpus);

/** all 4-word windows of the harvest, keyed "w1 w2 w3 w4" */
const H_4GRAMS = new Set();
for (let i = 0; i + 4 <= H_WORDS.length; i++) {
  H_4GRAMS.add(H_WORDS.slice(i, i + 4).join(" "));
}
const H_WORDSET = new Set(H_WORDS);

function sentenceAnchors(sentenceWords) {
  if (sentenceWords.length < 4) {
    // short fragment: all words must occur in the harvest (as a phrase order
    // cannot be checked meaningfully below 4 words, require each word)
    return sentenceWords.every((w) => H_WORDSET.has(w));
  }
  for (let i = 0; i + 4 <= sentenceWords.length; i++) {
    if (H_4GRAMS.has(sentenceWords.slice(i, i + 4).join(" "))) return true;
  }
  return false;
}

/** split a passage into sentence chunks on ۔ / ؟ / ! boundaries */
function splitSentences(text) {
  return text
    .split(/[۔؟!]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/* ---------- main ---------- */

const client = new pg.Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
await client.connect();

const { rows } = await client.query(`
  SELECT l."uniqueLessonCode" AS code, l."orderIndex" AS ord,
         b.data->>'textAr' AS textar, b.data->>'source' AS source
  FROM "LessonBlock" b
  JOIN "Lesson" l ON l.id = b."lessonId"
  WHERE b.type = 'ARABIC_PASSAGE' AND l."uniqueLessonCode" LIKE 'NAHW-NM-%'
  ORDER BY l."orderIndex"`);

await client.end();

let checks = 0;
let failures = 0;
function check(name, ok, detail = "") {
  checks++;
  if (!ok) failures++;
  const tag = ok ? "PASS" : "FAIL";
  console.log(`  ${tag} ${name}${detail ? ` — ${detail}` : ""}`);
}

const matnPassages = [];
const academyPassages = [];

for (const row of rows) {
  const isMatn = /نحوِ میر/.test(row.source || "");
  (isMatn ? matnPassages : academyPassages).push(row);
}

console.log(`\nRelease 2 matn-quote audit — ${rows.length} NAHW-NM passages`);
console.log(`  classified: ${matnPassages.length} matn-sourced, ${academyPassages.length} academy-authored`);

check(
  "classification totals (27 matn + 12 academy = 39)",
  matnPassages.length === 27 && academyPassages.length === 12 && rows.length === 39,
  `${matnPassages.length} + ${academyPassages.length}`
);

// academy passages must not cite the matn as their source
for (const row of academyPassages) {
  check(
    `${row.code}: academy passage not mislabelled`,
    !/متنِ نحوِ میر/.test(row.source || ""),
    (row.source || "").slice(0, 50)
  );
}

// matn passages: sentence-level anchoring
const flagged = [];
for (const row of matnPassages) {
  const sentences = splitSentences(row.textar || "");
  const unanchored = [];
  for (const s of sentences) {
    const words = normalizeWords(s);
    if (words.length === 0) continue;
    if (!sentenceAnchors(words)) unanchored.push(s.trim());
  }
  if (unanchored.length > 0) flagged.push({ code: row.code, unanchored });
}

console.log(`\n  matn anchoring: ${matnPassages.length} passages audited, ${flagged.length} with unanchored sentences`);
for (const f of flagged) {
  console.log(`  ✗ ${f.code}: ${f.unanchored.length} unanchored sentence(s)`);
  for (const s of f.unanchored) console.log(`      - ${s}`);
}
check(
  "every matn-sourced sentence anchors in the harvest (100%)",
  flagged.length === 0,
  flagged.length ? `${flagged.reduce((n, f) => n + f.unanchored.length, 0)} unanchored sentence(s) — see above` : "27/27 passages clean"
);

console.log(`\n===== RESULT: ${checks - failures} passed, ${failures} failed =====`);
if (failures > 0) {
  console.log("FAILURES: unanchored sentences mean the passage text drifted from (or was");
  console.log("not taken from) the harvested matn — fix the lesson content file and re-run");
  console.log("the idempotent producer before closing Release 2.");
  process.exit(1);
}
