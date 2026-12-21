// Verify logical integrity of the live database after the github/main merge
// recovery (crash + WAL replay). Expected values are the figures published in
// the root README ("read live from the database") plus the migration count.
// Connection style follows scripts/verify-prompt12.mjs (raw pg, no Prisma client).
import pg from "../../pgenv/node_modules/pg/lib/index.js";

const EXPECT = {
  programmes: 5,
  subjects: 22,
  books: 50,
  bookChapters: 184,
  curriculumVersions: 11,
  mappedChapters: 315,
  lessonsTotal: 63,
  lessonsPublished: 47,
  lessonBlocks: 856,
  arabicPassages: 233,
  minUsers: 18,
};

const rows = [];
const check = (name, actual, expected, cmp = (a, e) => a === e) => {
  const ok = cmp(actual, expected);
  rows.push(`${ok ? "PASS" : "FAIL"}  ${name}: ${actual} (expected ${expected})`);
  return ok;
};

const client = new pg.Client({
  connectionString:
    process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
});

async function main() {
  await client.connect();
  const one = async (sql) => (await client.query(sql)).rows[0];

  const [p] = [await one(`SELECT count(*)::int AS n FROM "CurriculumProgram"`)];
  const s = await one(`SELECT count(*)::int AS n FROM "Subject"`);
  const b = await one(`SELECT count(*)::int AS n FROM "Book"`);
  const bc = await one(`SELECT count(*)::int AS n FROM "BookChapter"`);
  const cv = await one(`SELECT count(*)::int AS n FROM "CurriculumVersion"`);
  const mc = await one(`SELECT count(*)::int AS n FROM "MappedChapter"`);
  const u = await one(`SELECT count(*)::int AS n FROM "User"`);
  const ls = await client.query(`SELECT "publicationStatus" AS status, count(*)::int AS n FROM "Lesson" GROUP BY "publicationStatus"`);
  const lt = await one(`SELECT count(*)::int AS n FROM "Lesson"`);
  const blk = await one(`SELECT count(*)::int AS n FROM "LessonBlock"`);
  const ap = await one(`SELECT count(*)::int AS n FROM "ArabicPassage"`);
  const ut = await one(`SELECT count(*)::int AS n FROM "UrduTranslation"`);
  const mig = await one(`SELECT count(*)::int AS n FROM "_prisma_migrations" WHERE finished_at IS NOT NULL`);
  const ex = await one(`SELECT count(*)::int AS n FROM "Examination"`);
  const q = await one(`SELECT count(*)::int AS n FROM "Question"`);

  const published = ls.rows.find((r) => r.status === "PUBLISHED")?.n ?? 0;

  check("programmes", p.n, EXPECT.programmes);
  check("subjects", s.n, EXPECT.subjects);
  check("books (catalogue)", b.n, EXPECT.books);
  check("book chapters", bc.n, EXPECT.bookChapters);
  check("curriculum versions", cv.n, EXPECT.curriculumVersions);
  check("MappedChapter coverage rows", mc.n, EXPECT.mappedChapters);
  check("lessons total", lt.n, EXPECT.lessonsTotal);
  check("lessons PUBLISHED", published, EXPECT.lessonsPublished);
  check("lesson content blocks", blk.n, EXPECT.lessonBlocks);
  check("arabic passages", ap.n, EXPECT.arabicPassages);
  check("passage↔translation pairing", ut.n, ap.n);
  check("users (>= 18 preserved)", u.n, EXPECT.minUsers, (a, e) => a >= e);

  rows.push(`INFO  applied migrations: ${mig.n}`);
  rows.push(`INFO  lesson status breakdown: ${ls.rows.map((r) => `${r.status}=${r.n}`).join(" ")}`);
  rows.push(`INFO  examinations: ${ex.n}, questions: ${q.n}`);

  console.log(rows.join("\n"));
  const failed = rows.filter((r) => r.startsWith("FAIL"));
  if (failed.length) {
    console.log(`\nRESULT: ${failed.length} check(s) FAILED — database recovery needs attention`);
    process.exitCode = 1;
  } else {
    console.log("\nRESULT: all checks passed — database intact after merge recovery");
  }
}

main()
  .catch((e) => {
    console.error("verify-merge-recovery crashed:", e);
    process.exitCode = 1;
  })
  .finally(() => client.end());
