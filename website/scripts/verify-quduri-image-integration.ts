#!/usr/bin/env node
/**
 * Verify the source-to-website IMAGE integration for Mukhtasar al-Quduri.
 *
 * This gate is intentionally database-independent. Run from website/:
 *   npx tsx scripts/verify-quduri-image-integration.ts
 *
 * It imports the actual typed lesson definitions and Zod block schema, checks
 * every diagram against its public asset, exercises valid/invalid URL inputs,
 * and guards the reader/editor mapping chain.
 */
import { existsSync, readdirSync, realpathSync, statSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { lessonBlockSchema } from "../src/lib/validation/content";
import { MUKHTASAR_QUDURI_CH01_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch1";
import { MUKHTASAR_QUDURI_CH02_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch2";
import { MUKHTASAR_QUDURI_CH03_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch3";
import { MUKHTASAR_QUDURI_CH04_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch4";
import { MUKHTASAR_QUDURI_CH05_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch5";
import { MUKHTASAR_QUDURI_CH06_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch6";
import { MUKHTASAR_QUDURI_CH07_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch7";
import { MUKHTASAR_QUDURI_CH08_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch8";
import { MUKHTASAR_QUDURI_CH09_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch9";
import { MUKHTASAR_QUDURI_CH10_LESSONS } from "../prisma/content/year03-mukhtasar-quduri-lessons-ch10";

const websiteRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const repoRoot = resolve(websiteRoot, "..");
const publicRoot = resolve(websiteRoot, "public");
const courseSourceRoot = resolve(
  repoRoot,
  "courses/A-3-YEAR-DARS-E-NIZAMI/YEAR-03/01-HANAFI-FIQH-MUKHTASAR-AL-QUDURI",
);
const coursePublicRoot = resolve(publicRoot, "courses", "mukhtasar-al-quduri");
const coursePublicPrefix = coursePublicRoot.endsWith(sep)
  ? coursePublicRoot
  : coursePublicRoot + sep;

const lessons = [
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
];

let passed = 0;
const failures: string[] = [];

function check(name: string, ok: boolean, detail = ""): void {
  if (ok) {
    passed++;
    console.log(`PASS ${name}${detail ? ` — ${detail}` : ""}`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.error(`FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function safeCoursePath(value: string): boolean {
  if (
    !value.startsWith("/courses/mukhtasar-al-quduri/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[?#\s]/.test(value)
  ) return false;

  const segments = value.slice(1).split("/");
  return segments.every(
    (segment) =>
      segment.length > 0 &&
      segment !== "." &&
      segment !== ".." &&
      /^[A-Za-z0-9._-]+$/.test(segment),
  );
}

function collectSvgFiles(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return collectSvgFiles(path);
    return entry.isFile() && entry.name.toLowerCase().endsWith(".svg") ? [path] : [];
  });
}

function schemaAccepts(url: string): boolean {
  return lessonBlockSchema.safeParse({
    type: "IMAGE",
    data: { url, altUr: "نمونہ متبادل متن", captionUr: "نمونہ تصویری عنوان" },
  }).success;
}

console.log("=== 1. Typed lesson inventory ===");
const codes = lessons.map((lesson) => lesson.code);
check("47 typed Quduri lessons", lessons.length === 47, `found ${lessons.length}`);
check("lesson codes are unique", new Set(codes).size === codes.length);
const indexes = lessons.map((lesson) => lesson.orderIndex).sort((a, b) => a - b);
check(
  "global orderIndex sequence is continuous (1–47)",
  indexes.length === 47 && indexes.every((value, i) => value === i + 1),
);

console.log("\n=== 2. IMAGE blocks and local SVG assets ===");
const referencedPaths: string[] = [];
let imageBlockCount = 0;
let missingAltCount = 0;
let missingCaptionCount = 0;
let schemaFailureCount = 0;
let unsafePathCount = 0;
let missingAssetCount = 0;

for (const lesson of lessons) {
  const imageBlocks = lesson.blocks.filter((block) => block.type === "IMAGE");
  if (imageBlocks.length !== 1) {
    failures.push(`${lesson.code}: expected exactly one IMAGE block, found ${imageBlocks.length}`);
    console.error(`FAIL ${lesson.code}: expected exactly one IMAGE block, found ${imageBlocks.length}`);
    continue;
  }

  const image = imageBlocks[0];
  imageBlockCount++;
  const { url, altUr, captionUr } = image.data;
  if (typeof altUr !== "string" || altUr.trim().length < 3) missingAltCount++;
  if (typeof captionUr !== "string" || captionUr.trim().length === 0) missingCaptionCount++;

  if (!safeCoursePath(url) || !url.toLowerCase().endsWith(".svg")) {
    unsafePathCount++;
    console.error(`FAIL ${lesson.code}: unsafe or non-SVG course asset path: ${url}`);
    continue;
  }

  const assetPath = resolve(publicRoot, url.slice(1));
  if (!assetPath.startsWith(coursePublicPrefix)) {
    unsafePathCount++;
    console.error(`FAIL ${lesson.code}: resolved path escaped the course public directory: ${url}`);
    continue;
  }

  if (!existsSync(assetPath) || !statSync(assetPath).isFile()) {
    missingAssetCount++;
    console.error(`FAIL ${lesson.code}: public SVG asset is missing: ${url}`);
    continue;
  }

  try {
    const realAssetPath = realpathSync(assetPath);
    const realCourseRoot = realpathSync(coursePublicRoot);
    if (!realAssetPath.startsWith(realCourseRoot + sep)) {
      unsafePathCount++;
      console.error(`FAIL ${lesson.code}: SVG resolves outside the course asset directory: ${url}`);
      continue;
    }
  } catch {
    missingAssetCount++;
    console.error(`FAIL ${lesson.code}: could not resolve SVG asset: ${url}`);
    continue;
  }

  if (!schemaAccepts(url)) {
    schemaFailureCount++;
    console.error(`FAIL ${lesson.code}: CMS lessonBlockSchema rejected ${url}`);
  }
  referencedPaths.push(url);
}

check("exactly one IMAGE block per lesson", imageBlockCount === lessons.length, `${imageBlockCount}/${lessons.length}`);
check("all IMAGE blocks have descriptive Urdu alt text", missingAltCount === 0, `missing ${missingAltCount}`);
check("all IMAGE blocks have Urdu captions", missingCaptionCount === 0, `missing ${missingCaptionCount}`);
check("all image paths are safe root-relative course SVG paths", unsafePathCount === 0, `unsafe ${unsafePathCount}`);
check("all referenced public SVG assets exist", missingAssetCount === 0, `missing ${missingAssetCount}`);
check("CMS Zod schema accepts every lesson IMAGE payload", schemaFailureCount === 0, `rejected ${schemaFailureCount}`);
check("all lesson image paths are unique", new Set(referencedPaths).size === referencedPaths.length);

const publicAssets = collectSvgFiles(coursePublicRoot);
const publicAssetSet = new Set(publicAssets.map((path) => `/courses/mukhtasar-al-quduri/${path.slice(coursePublicRoot.length + 1)}`));
const referencedSet = new Set(referencedPaths);
const missingReferences = [...referencedSet].filter((path) => !publicAssetSet.has(path));
const unusedAssets = [...publicAssetSet].filter((path) => !referencedSet.has(path));
check("47 public SVG assets", publicAssets.length === 47, `found ${publicAssets.length}`);
check("no missing or unreferenced course SVG assets", missingReferences.length === 0 && unusedAssets.length === 0, `missing ${missingReferences.length}, unused ${unusedAssets.length}`);

console.log("\n=== 3. Learner Markdown embeds and source SVG parity ===");
const chapterMarkdownFiles = readdirSync(courseSourceRoot)
  .filter((name) => /^CHAPTER-\d{2}-.+-LESSONS\.md$/.test(name))
  .sort();
check("10 chapter learner Markdown files", chapterMarkdownFiles.length === 10, "found " + chapterMarkdownFiles.length);

let markdownImageCount = 0;
let missingMarkdownImageCount = 0;
let markdownAltIssueCount = 0;
let sourceSvgMismatchCount = 0;
let markdownSetMismatchCount = 0;

for (const fileName of chapterMarkdownFiles) {
  const chapterMatch = fileName.match(/^CHAPTER-(\d{2})-/);
  if (!chapterMatch) continue;
  const chapterNumber = Number(chapterMatch[1]);
  const chapterFolder = "chapter-" + String(chapterNumber).padStart(2, "0");
  const markdown = readFileSync(resolve(courseSourceRoot, fileName), "utf8");
  const embeds = [...markdown.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)].map((match) => ({
    alt: match[1],
    path: match[2],
  }));
  markdownImageCount += embeds.length;

  const lessonImages = lessons.flatMap((lesson) =>
    lesson.chapter === chapterNumber
      ? lesson.blocks
          .filter((block) => block.type === "IMAGE")
          .map((block) => block.data.url)
      : [],
  );
  const expectedPaths = lessonImages.map((url) =>
    url.startsWith("/courses/mukhtasar-al-quduri/")
      ? "./assets/" + url.slice("/courses/mukhtasar-al-quduri/".length)
      : "",
  );
  const expectedSet = new Set(expectedPaths);
  const embeddedSet = new Set(embeds.map((embed) => embed.path));

  if (
    embeds.length !== expectedPaths.length ||
    embeddedSet.size !== embeds.length ||
    expectedSet.size !== expectedPaths.length ||
    [...expectedSet].some((path) => !embeddedSet.has(path)) ||
    [...embeddedSet].some((path) => !expectedSet.has(path))
  ) {
    markdownSetMismatchCount++;
    console.error("FAIL " + fileName + ": Markdown image embeds do not exactly match chapter typed IMAGE blocks");
  }

  for (const embed of embeds) {
    if (embed.alt.trim().length < 3) {
      markdownAltIssueCount++;
      console.error("FAIL " + fileName + ": image embed has missing/insufficient alt text: " + embed.path);
    }
    const safeMarkdownPath = new RegExp("^\\./assets/" + chapterFolder + "/[A-Za-z0-9._-]+\\.svg$");
    if (!safeMarkdownPath.test(embed.path)) {
      missingMarkdownImageCount++;
      console.error("FAIL " + fileName + ": image embed is not a safe chapter-relative SVG: " + embed.path);
      continue;
    }

    const sourceAsset = resolve(courseSourceRoot, embed.path.slice(2));
    const expectedSourceRoot = resolve(courseSourceRoot, "assets", chapterFolder);
    if (!sourceAsset.startsWith(expectedSourceRoot + sep) || !existsSync(sourceAsset) || !statSync(sourceAsset).isFile()) {
      missingMarkdownImageCount++;
      console.error("FAIL " + fileName + ": Markdown source SVG is missing or outside chapter assets: " + embed.path);
      continue;
    }

    const publicUrl = "/courses/mukhtasar-al-quduri/" + chapterFolder + "/" + embed.path.split("/").at(-1);
    const publicAsset = resolve(publicRoot, publicUrl.slice(1));
    if (!existsSync(publicAsset) || !statSync(publicAsset).isFile()) {
      missingMarkdownImageCount++;
      console.error("FAIL " + fileName + ": matching public SVG is missing: " + publicUrl);
      continue;
    }
    if (!readFileSync(sourceAsset).equals(readFileSync(publicAsset))) {
      sourceSvgMismatchCount++;
      console.error("FAIL " + fileName + ": public SVG bytes differ from Markdown source: " + embed.path);
    }
  }
}

check("all 47 chapter diagrams are embedded in learner Markdown", markdownImageCount === 47, "found " + markdownImageCount);
check("each chapter Markdown embeds exactly its typed lesson IMAGE paths", markdownSetMismatchCount === 0, "mismatched chapters " + markdownSetMismatchCount);
check("all Markdown embeds have descriptive alt text", markdownAltIssueCount === 0, "issues " + markdownAltIssueCount);
check("all Markdown source SVG assets and matching public files exist", missingMarkdownImageCount === 0, "missing/unsafe " + missingMarkdownImageCount);
check("public SVG bytes match original Markdown source assets", sourceSvgMismatchCount === 0, "mismatches " + sourceSvgMismatchCount);
console.log("\n=== 4. Actual CMS URL schema behavior ===");
check("CMS schema accepts root-relative SVG path", schemaAccepts("/courses/mukhtasar-al-quduri/chapter-01/example.svg"));
check("CMS schema accepts HTTPS URL", schemaAccepts("https://cdn.example.org/example.svg"));
check("CMS schema accepts HTTP URL", schemaAccepts("http://cdn.example.org/example.png"));
for (const value of [
  "//evil.example/example.svg",
  "/courses/../secret.svg",
  "/courses\\secret.svg",
  "/courses/example.svg?x=1",
  "/courses//example.svg",
  "javascript:alert(1)",
  "data:image/svg+xml;base64,PHN2Zz4=",
]) {
  check(`CMS schema rejects unsafe image source: ${value}`, !schemaAccepts(value));
}

console.log("\n=== 5. Reader and editor wiring ===");
const readSource = (path: string) => readFileSync(resolve(websiteRoot, path), "utf8");
const sectionMapper = readSource("src/lib/lessonSections.ts");
const secondaryMapper = readSource("src/components/learn/DbLessonBlocks.tsx");
const renderer = readSource("src/components/learn/LessonBlockRenderer.tsx");
const constants = readSource("src/lib/constants/content.ts");
const editor = readSource("src/components/admin/LessonEditor.tsx");
const validator = readSource("src/lib/validation/content.ts");
const syllabusSeeder = readSource("prisma/populate-year03-syllabus.ts");
const lessonRunner = readSource("prisma/produce-year03-lessons.ts");
const productionEngine = readSource("prisma/lesson-production.ts");
const databaseVerifier = readSource("scripts/verify-year03-lessons.mjs");

check("main reader adapter maps IMAGE to image", /case "IMAGE"[\s\S]*?kind: "image"/.test(sectionMapper));
check("secondary database adapter maps IMAGE to image", /case "IMAGE"[\s\S]*?kind: "image"/.test(secondaryMapper));
check("renderer outputs image src, Urdu alt and caption", /case "image"[\s\S]*?src=\{block\.url\}[\s\S]*?alt=\{block\.altUr\}[\s\S]*?figcaption/.test(renderer));
check("IMAGE is allowed in the ANALYSIS section", /ANALYSIS:\s*\[[^\]]*"IMAGE"/.test(constants));
check("admin lesson editor supports IMAGE blocks", /"IMAGE" \| "ATTACHMENT"/.test(editor) && /case "IMAGE":/.test(editor));
check("image URL validator is used by IMAGE block schema", /url: lessonImageUrlSchema/.test(validator));

check(
  "Year-03 database scripts require an explicit DATABASE_URL",
  [syllabusSeeder, lessonRunner, databaseVerifier].every(
    (source) =>
      source.includes("DATABASE_URL is required") &&
      !source.includes("127.0.0.1:5433/darsacademy"),
  ),
);
check(
  "syllabus preflight refuses existing non-DRAFT lesson rows",
  /protectedPlanned[\s\S]*?publicationStatus !== "DRAFT"/.test(syllabusSeeder),
);
check(
  "syllabus preflight refuses to change chapters used by non-DRAFT lessons",
  /protectedChapterLessons[\s\S]*?publicationStatus: \{ not: "DRAFT" \}/.test(syllabusSeeder),
);
check(
  "planned lesson updates are atomically restricted to DRAFT rows",
  /lesson\.updateMany\([\s\S]*?publicationStatus: "DRAFT"/.test(syllabusSeeder),
);
check(
  "non-DRAFT curriculum versions are protected from status demotion",
  /existingVersion && existingVersion\.status !== "DRAFT"/.test(syllabusSeeder) &&
    /update: \{ notesUr: opts\.versionNotesUr \}/.test(syllabusSeeder),
);
check(
  "Year-03 database verifier requires both version labels for every configured programme",
  databaseVerifier.includes('LEFT JOIN "CurriculumVersion" v') &&
    databaseVerifier.includes("const expectedLabels = [") &&
    databaseVerifier.includes("missingProgrammeLabels.length === 0") &&
    databaseVerifier.includes("presentVersionCount === expectedVersionCount"),
);
check(
  "Year-03 database verifier checks one-to-one Arabic/Urdu passage pairing",
  databaseVerifier.includes('SELECT id, "type", "data", "arabicPassageId"') &&
    databaseVerifier.includes("const passageIds = new Set(aps.map((block) => block.id))") &&
    databaseVerifier.includes("translationsPerPassage.get(passage.id) !== 1") &&
    databaseVerifier.includes("!passageIds.has(translation.arabicPassageId)") &&
    databaseVerifier.includes("pairingIssues === 0"),
);
check(
  "active programme mappings are protected before assessment changes",
  /mappingWouldChange[\s\S]*?version\.status === "ACTIVE"/.test(syllabusSeeder),
);
check(
  "Year-03 lesson production explicitly stays in draft-only mode",
  /publish: false/.test(lessonRunner) && /opts\.publish === false/.test(productionEngine),
);

const draftModeStart = productionEngine.indexOf("opts.publish === false");
const legacyUpsert = productionEngine.indexOf(": await prisma.lesson.upsert", draftModeStart);
const draftMetadataBranch = productionEngine.slice(draftModeStart, legacyUpsert);
const blockTransaction = productionEngine.indexOf("await prisma.$transaction");
const transactionGuard = productionEngine.indexOf("tx.lesson.updateMany", blockTransaction);
const transactionStateFilter = productionEngine.indexOf('publicationStatus: "DRAFT"', transactionGuard);
const blockDelete = productionEngine.indexOf("tx.lessonBlock.deleteMany", blockTransaction);
const lockFailureGuard = productionEngine.indexOf("draftLock.count !== 1", transactionGuard);
const lockFailureMessage = productionEngine.indexOf("production aborted without replacing blocks", lockFailureGuard);

check(
  "draft-only lesson metadata writes are conditional on DRAFT state",
  draftModeStart >= 0 &&
    draftMetadataBranch.includes("prisma.lesson.updateMany") &&
    draftMetadataBranch.includes('publicationStatus: "DRAFT"'),
);
check(
  "draft-only metadata branch creates new rows but does not use unconditional upsert",
  draftMetadataBranch.includes("prisma.lesson.create") &&
    !draftMetadataBranch.includes("prisma.lesson.upsert"),
);
check(
  "draft-only content transaction locks and rechecks DRAFT before deleting blocks",
  blockTransaction >= 0 &&
    transactionGuard > blockTransaction &&
    transactionStateFilter > transactionGuard &&
    blockDelete > transactionStateFilter,
);
check(
  "draft-only engine aborts when the state-conditional content lock fails",
  lockFailureGuard > transactionGuard &&
    lockFailureMessage > lockFailureGuard,
);

console.log(`\nResult: ${passed} passed, ${failures.length} failed.`);
if (failures.length) {
  console.error("\nFailures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log("Quduri source-to-website image integration is structurally verified.");
}
