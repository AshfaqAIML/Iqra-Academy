/**
 * Assign the 19-section structure (Prompt 7 §4) to existing lesson blocks.
 * Section follows the block's natural section (SECTION_BLOCK_TYPES); a
 * URDU_TRANSLATION inherits the section of the ARABIC_PASSAGE it translates
 * so pairing is preserved in the reader.
 *
 * Run: node scripts/assign-sections.mjs   (DATABASE_URL default = dev DB)
 */
import pg from "/home/z/my-project/pgenv/node_modules/pg/lib/index.js";
const { Client } = pg.default ?? pg;

const NATURAL_SECTION = {
  ARABIC_PASSAGE: "ARABIC_TEXT",
  URDU_TRANSLATION: null, // inherits its Arabic block's section
  EXPLANATION_UR: "EXPLANATION",
  EXAMPLE: "EXAMPLES",
  TABLE: "ANALYSIS",
  DEFINITION: "TERMS",
  EXERCISE: "EXERCISES",
  GLOSSARY: "VOCABULARY",
  SUMMARY: "SUMMARY",
  CALLOUT: "EXPLANATION",
  FOOTNOTE: "REFERENCES",
  REFERENCE: "REFERENCES",
  EDITOR_NOTE: "INTRODUCTION",
  VIDEO: "OPTIONAL_VIDEO",
  IMAGE: "ANALYSIS",
  ATTACHMENT: "FURTHER_READING",
  MATH: "ANALYSIS",
  NARRATORS: "ARABIC_TEXT",
};

const client = new Client({
  host: "127.0.0.1",
  port: 5433,
  user: "z",
  database: process.env.DB_NAME ?? "darsacademy",
});
await client.connect();

const lessons = await client.query(
  `SELECT id, "uniqueLessonCode" FROM "Lesson" WHERE "deletedAt" IS NULL`,
);
let updated = 0;
for (const lesson of lessons.rows) {
  const blocks = await client.query(
    `SELECT id, type, "orderIndex", data FROM "LessonBlock" WHERE "lessonId" = $1 ORDER BY "orderIndex" ASC`,
    [lesson.id],
  );
  let lastArabicSection = null;
  for (const b of blocks.rows) {
    const data = b.data ?? {};
    let section = NATURAL_SECTION[b.type] ?? "EXPLANATION";
    if (b.type === "URDU_TRANSLATION") {
      const arabicBlockOrder = Number(data.arabicBlockOrder ?? 0);
      const arabic = blocks.rows.find((x) => x.type === "ARABIC_PASSAGE" && x.orderIndex === arabicBlockOrder);
      section = arabic
        ? NATURAL_SECTION.ARABIC_PASSAGE
        : lastArabicSection ?? "TRANSLATION";
    }
    if (b.type === "ARABIC_PASSAGE") lastArabicSection = section;
    await client.query(`UPDATE "LessonBlock" SET "sectionKey" = $1 WHERE "id" = $2`, [section, b.id]);
    updated++;
  }
  console.log(`${lesson.uniqueLessonCode}: ${blocks.rows.length} blocks sectioned`);
}
console.log(`total blocks updated: ${updated}`);
await client.end();
