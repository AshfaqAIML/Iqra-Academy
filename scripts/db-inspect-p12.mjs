// db-inspect-p12.mjs — Prompt 12 planning: current lesson content state
import pg from "../pgenv/node_modules/pg/lib/index.js";

const client = new pg.Client({
  host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy",
});

const q = async (label, sql) => {
  const r = await client.query(sql);
  console.log(`\n== ${label} ==`);
  for (const row of r.rows) console.log(JSON.stringify(row));
};

await client.connect();

await q("lessons by book + status", `
  SELECT b."titleUr" AS book, l."uniqueLessonCode" AS code, l."orderIndex" AS ord,
         l."titleUr" AS title, l."publicationStatus" AS pub,
         l."academicReviewStatus" AS acad, l."sourceVerificationStatus" AS src,
         (SELECT COUNT(*) FROM "LessonBlock" lb WHERE lb."lessonId"=l.id) AS blocks
  FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId"
  ORDER BY b."titleUr", l."orderIndex";`);

await q("section keys used", `
  SELECT lb."sectionKey", COUNT(*) AS n
  FROM "LessonBlock" lb GROUP BY lb."sectionKey" ORDER BY n DESC;`);

await q("block types used", `
  SELECT lb.type, COUNT(*) AS n
  FROM "LessonBlock" lb GROUP BY lb.type ORDER BY n DESC;`);

await q("chapters of mizan-as-sarf", `
  SELECT bc."orderIndex", bc."titleUr", bc."titleAr", (SELECT COUNT(*) FROM "Lesson" l WHERE l."chapterId"=bc.id) AS lessons
  FROM "BookChapter" bc JOIN "Book" b ON b.id=bc."bookId"
  WHERE b.slug='mizan-as-sarf' ORDER BY bc."orderIndex";`);

await q("user-added content (recent lessons)", `
  SELECT l."uniqueLessonCode", l."titleUr", l."createdAt", l."publicationStatus",
         (SELECT COUNT(*) FROM "LessonBlock" lb WHERE lb."lessonId"=l.id) AS blocks
  FROM "Lesson" l ORDER BY l."createdAt" DESC LIMIT 15;`);

await q("users count", `SELECT COUNT(*) AS users FROM "User";`);
await client.end();
