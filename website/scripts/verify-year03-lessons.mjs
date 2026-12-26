#!/usr/bin/env node
/**
 * verify-year03-lessons.mjs — post-production verification gate for the
 * Year-03 batch (Mukhtasar al-Quduri 47 + Usul al-Shashi 10).
 *
 * Checks against the LIVE database (DATABASE_URL env or pg direct):
 *   1. chapter inventories (Quduri: 60 kitab rows preserved + 10 teaching
 *      rows at 101–110; Shashi: 10 chapters);
 *   2. modules (4 + 4);
 *   3. lesson counts + publication statuses (47 + 10 DRAFT, 0 PUBLISHED);
 *   4. every lesson: ≥20 blocks, every URDU_TRANSLATION paired one-to-one to an
 *      ARABIC_PASSAGE, ≥5 exercises, ≥1 reference, non-empty payloads;
 *   5. every Quduri lesson: exactly one local IMAGE block, and its public
 *      SVG asset exists under website/public/courses/mukhtasar-al-quduri;
 *   6. CurriculumVersions exist and are DRAFT (honest readiness);
 *   7. preservation: previous 163 published lessons intact (163 total).

 * Exits non-zero on any failure. Run:
 *   DATABASE_URL=postgresql://... node scripts/verify-year03-lessons.mjs
 */
import "dotenv/config";
import pg from "../node_modules/pg/lib/index.js";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const websiteRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const publicRoot = resolve(websiteRoot, "public");

const conn = process.env.DATABASE_URL?.trim();
if (!conn) {
  throw new Error("DATABASE_URL is required. Set the intended development database explicitly before running Year-03 verification.");
}
const c = new pg.Client({ connectionString: conn });
await c.connect();
const q = async (sql, params) => (await c.query(sql, params)).rows;

let pass = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  if (ok) { pass++; console.log(`  PASS ${name}${detail ? ` — ${detail}` : ""}`); }
  else { failures.push(`${name}${detail ? ` — ${detail}` : ""}`); console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`); }
};

console.log("=== 1. Books + chapter inventories ===");
const qd = (await q(`SELECT id FROM "Book" WHERE slug='mukhtasar-al-quduri'`))[0];
const sh = (await q(`SELECT id FROM "Book" WHERE slug='usul-al-shashi'`))[0];
check("books present", !!qd && !!sh);

const qdCh = await q(`SELECT "orderIndex", "requiredTopicsUr" FROM "BookChapter" WHERE "bookId"=$1 AND "deletedAt" IS NULL ORDER BY "orderIndex"`, [qd.id]);
const kitab = qdCh.filter((r) => r.orderIndex <= 60);
const teaching = qdCh.filter((r) => r.orderIndex >= 101 && r.orderIndex <= 110);
check("Quduri kitab inventory preserved (60 rows)", kitab.length === 60, `found ${kitab.length}`);
check("Quduri teaching chapters 101–110", teaching.length === 10, `found ${teaching.length}`);
check("teaching rows carry requiredTopicsUr", teaching.every((r) => Array.isArray(r.requiredTopicsUr) && r.requiredTopicsUr.length > 0));

const shCh = await q(`SELECT "requiredTopicsUr" FROM "BookChapter" WHERE "bookId"=$1 AND "deletedAt" IS NULL ORDER BY "orderIndex"`, [sh.id]);
check("Shashi chapters 1–10 with topics", shCh.length === 10 && shCh.every((r) => Array.isArray(r.requiredTopicsUr) && r.requiredTopicsUr.length > 0), `found ${shCh.length}`);

console.log("\n=== 2. Modules ===");
const qdM = await q(`SELECT count(*)::int AS n FROM "Module" WHERE "bookId"=$1`, [qd.id]);
const shM = await q(`SELECT count(*)::int AS n FROM "Module" WHERE "bookId"=$1`, [sh.id]);
check("modules (Quduri 4, Shashi 4)", qdM[0].n === 4 && shM[0].n === 4, `${qdM[0].n}/${shM[0].n}`);

console.log("\n=== 3. Lessons ===");
const qdL = await q(`SELECT "uniqueLessonCode", "publicationStatus", "moduleId", "learningObjectivesUr" FROM "Lesson" WHERE "bookId"=$1`, [qd.id]);
const shL = await q(`SELECT "uniqueLessonCode", "publicationStatus", "moduleId", "learningObjectivesUr" FROM "Lesson" WHERE "bookId"=$1`, [sh.id]);
check("Quduri lessons = 47", qdL.length === 47, `found ${qdL.length}`);
check("Shashi lessons = 10", shL.length === 10, `found ${shL.length}`);
check("all Year-03 lessons remain DRAFT pending qualified review", [...qdL, ...shL].every((l) => l.publicationStatus === "DRAFT"));
check("no Year-03 lesson is prematurely PUBLISHED", [...qdL, ...shL].every((l) => l.publicationStatus !== "PUBLISHED"));
check("all carry moduleId + objectives", [...qdL, ...shL].every((l) => l.moduleId != null && Array.isArray(l.learningObjectivesUr) && l.learningObjectivesUr.length > 0));

console.log("\n=== 4. Block integrity per lesson ===");
let blockIssues = 0;
let imageIssues = 0;
let pairingIssues = 0;
const allIds = [...qdL, ...shL].map((l) => l.uniqueLessonCode);
for (const code of allIds) {
  const blocks = await q(
    `SELECT id, "type", "data", "arabicPassageId" FROM "LessonBlock" lb
     JOIN "Lesson" l ON l.id = lb."lessonId"
     WHERE l."uniqueLessonCode" = $1 ORDER BY lb."orderIndex"`, [code]);
  const aps = blocks.filter((b) => b.type === "ARABIC_PASSAGE");
  const uts = blocks.filter((b) => b.type === "URDU_TRANSLATION");
  const exs = blocks.filter((b) => b.type === "EXERCISE");
  const refs = blocks.filter((b) => b.type === "REFERENCE");
  const images = blocks.filter((b) => b.type === "IMAGE");
  const isQuduri = code.startsWith("FIQH-QD-");
  const imageUrl = images[0]?.data?.url;
  const imagePath = typeof imageUrl === "string" && imageUrl.startsWith("/courses/mukhtasar-al-quduri/")
    ? resolve(publicRoot, imageUrl.slice(1))
    : null;
  const publicPrefix = publicRoot.endsWith(sep) ? publicRoot : publicRoot + sep;
  const imagePathIsSafe = !!imagePath && imagePath.startsWith(publicPrefix);
  const imageAssetExists = imagePathIsSafe && existsSync(imagePath);
  const lessonImageIssue = isQuduri && (
    images.length !== 1 || !imageAssetExists || !String(images[0]?.data?.altUr ?? "").trim()
  );
  if (lessonImageIssue) imageIssues++;
  const passageIds = new Set(aps.map((block) => block.id));
  const translationsPerPassage = new Map();
  for (const translation of uts) {
    if (!translation.arabicPassageId || !passageIds.has(translation.arabicPassageId)) continue;
    translationsPerPassage.set(
      translation.arabicPassageId,
      (translationsPerPassage.get(translation.arabicPassageId) ?? 0) + 1,
    );
  }
  const unpairedPassages = aps.filter(
    (passage) => translationsPerPassage.get(passage.id) !== 1,
  );
  const invalidTranslationTargets = uts.filter(
    (translation) => !passageIds.has(translation.arabicPassageId),
  );
  const pairingIssue = unpairedPassages.length > 0 || invalidTranslationTargets.length > 0;
  if (pairingIssue) pairingIssues++;
  const emptyText = blocks.filter((b) => {
    const d = b.data;
    if (typeof d !== "object" || d === null) return true;
    // accept nested shapes: items[] / points[] hold the payload
    const has = (v) => typeof v === "string" && v.trim().length > 0;
    if (Object.values(d).some(has)) return false;
    const items = d.items ?? d.points;
    if (Array.isArray(items)) {
      return !items.some((it) =>
        typeof it === "string" ? it.trim().length > 0
          : typeof it === "object" && it !== null && Object.values(it ?? {}).some(has),
      );
    }
    return true;
  });
  const bad = blocks.length < 20 || aps.length !== uts.length || pairingIssue || exs.length < 5 || refs.length < 1 || emptyText.length > 0 || lessonImageIssue;
  if (bad) {
    blockIssues++;
    console.log(`  ISSUE ${code}: blocks=${blocks.length} AP=${aps.length} UT=${uts.length} pairErrors=${unpairedPassages.length + invalidTranslationTargets.length} ex=${exs.length} refs=${refs.length} images=${images.length} imageAssetExists=${imageAssetExists} empty=${emptyText.length}`);
  }
}
check("every Quduri lesson has exactly one local IMAGE block and existing SVG asset", imageIssues === 0, `issues=${imageIssues}`);
check("every lesson has one-to-one Arabic/Urdu passage pairing", pairingIssues === 0, `lessons with pair errors=${pairingIssues}`);
check("every lesson ≥20 blocks, paired AP/UT, ≥5 exercises, ≥1 ref, non-empty payloads", blockIssues === 0, `issues=${blockIssues}`);

console.log("\n=== 5. CurriculumVersions (honest DRAFT) ===");
const expectedLabels = [
  "سالِ ۳: مختصر القدوری منتخب ابواب — تدریسی نصاب",
  "سالِ ۳: اصول الشاشی — تدریسی نصاب",
];
const programmeVersionRows = await q(
  `SELECT p.id AS "programId", p."familyKey", p."variantKey",
          v."versionLabel", v.status
   FROM "CurriculumProgram" p
   LEFT JOIN "CurriculumVersion" v
     ON v."programId" = p.id
    AND v."versionLabel" = ANY($1::text[])
   WHERE p."deletedAt" IS NULL
     AND (
       (p."familyKey" = 'A' AND p."variantKey" = 'STANDARD') OR
       (p."familyKey" = 'B' AND p."variantKey" = 'STANDARD') OR
       (p."familyKey" = 'C' AND p."variantKey" = 'SEVEN_YEAR') OR
       (p."familyKey" = 'C' AND p."variantKey" = 'EIGHT_YEAR') OR
       (p."familyKey" = 'D' AND p."variantKey" = 'STANDARD')
     )
   ORDER BY p."familyKey", p."variantKey", v."versionLabel"`,
  [expectedLabels],
);
const programmeVersionMap = new Map();
for (const row of programmeVersionRows) {
  if (!programmeVersionMap.has(row.programId)) {
    programmeVersionMap.set(row.programId, {
      familyKey: row.familyKey,
      variantKey: row.variantKey,
      versions: [],
    });
  }
  if (row.versionLabel != null) {
    programmeVersionMap.get(row.programId).versions.push({
      versionLabel: row.versionLabel,
      status: row.status,
    });
  }
}
const configuredProgrammes = [...programmeVersionMap.values()];
const presentVersionCount = configuredProgrammes.reduce(
  (count, programme) => count + programme.versions.length,
  0,
);
const missingProgrammeLabels = configuredProgrammes.flatMap((programme) =>
  expectedLabels
    .filter((label) => !programme.versions.some((version) => version.versionLabel === label))
    .map((label) => programme.familyKey + "/" + programme.variantKey + " missing " + label),
);
const expectedVersionCount = configuredProgrammes.length * expectedLabels.length;
check("configured Year-03 programme families exist", configuredProgrammes.length > 0, `found ${configuredProgrammes.length}`);
check(
  "each configured programme has both Year-03 CurriculumVersions",
  configuredProgrammes.length > 0 && missingProgrammeLabels.length === 0,
  missingProgrammeLabels.length ? missingProgrammeLabels.join("; ") : `${configuredProgrammes.length} programmes × 2 labels`,
);
check(
  "all expected Year-03 CurriculumVersions are DRAFT",
  presentVersionCount === expectedVersionCount &&
    configuredProgrammes.every((programme) => programme.versions.every((version) => version.status === "DRAFT")),
  `${presentVersionCount}/${expectedVersionCount} expected versions are present and DRAFT`,
);

console.log("\n=== 6. Preservation (previous releases intact) ===");
const totals = await q(`SELECT b.slug, count(*)::int AS n FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE l."publicationStatus"='PUBLISHED' GROUP BY b.slug`);
const byslug = Object.fromEntries(totals.map((r) => [r.slug, r.n]));
check("arabic-foundations 42", byslug["arabic-foundations"] === 42, `${byslug["arabic-foundations"]}`);
check("mizan-as-sarf 21", byslug["mizan-as-sarf"] === 21, `${byslug["mizan-as-sarf"]}`);
check("nahw-mir 39", byslug["nahw-mir"] === 39, `${byslug["nahw-mir"]}`);
check("al-kafiya 61", byslug["al-kafiya"] === 61, `${byslug["al-kafiya"]}`);
const total = totals.reduce((s, r) => s + r.n, 0);
check("platform total 163 (previous published releases only)", total === 163, `total=${total}`);

console.log(`\n${pass} passed, ${failures.length} failed`);
await c.end();
if (failures.length > 0) process.exit(1);
