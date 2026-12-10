#!/usr/bin/env node
// Release-2 scoping queries: catalogue state for the next subjects after
// Release 1 (Arabic Foundations + Mizan al-Sarf), and lesson coverage.
// Usage: node scripts/release2-scope.mjs
import pg from '/home/z/my-project/pgenv/node_modules/pg/lib/index.js';
const { Client } = pg;

const c = new Client({ connectionString: 'postgresql://z@127.0.0.1:5433/darsacademy' });
await c.connect();

const q = async (label, sql) => {
  const r = await c.query(sql);
  console.log(`\n== ${label}`);
  if (!r.rows.length) { console.log('  (none)'); return; }
  for (const row of r.rows) console.log('  ' + Object.values(row).join(' · '));
};

await q('Sarf/Nahw/Sigha books in catalogue', `
  SELECT b."titleUr", COALESCE(a."nameUr",'?'), COALESCE(s."nameUr",'?'), b."verificationStatus"
  FROM "Book" b
  LEFT JOIN "Author" a ON a.id = b."authorId"
  LEFT JOIN "Subject" s ON s.id = b."subjectId"
  WHERE s."nameUr" LIKE '%نحو%' OR s."nameUr" LIKE '%صرف%'
     OR b."titleUr" LIKE '%صرف%' OR b."titleUr" LIKE '%نحو%' OR b."titleUr" LIKE '%صیغہ%'
     OR b."titleUr" LIKE '%آمل%' OR b."titleUr" LIKE '%کافی%'
  ORDER BY s."nameUr", b."titleUr"`);

await q('Books with lessons (by workflow status)', `
  SELECT b."titleUr", l."publicationStatus", COUNT(*) FROM "Lesson" l
  JOIN "BookChapter" bc ON bc.id = l."chapterId"
  JOIN "Book" b ON b.id = bc."bookId"
  GROUP BY b."titleUr", l."publicationStatus" ORDER BY b."titleUr", l."publicationStatus"`);

await q('Subjects with lesson counts (top 15)', `
  SELECT s."nameUr", COUNT(l.id) FROM "Subject" s
  LEFT JOIN "ProgramSubjectMapping" m ON m."subjectId" = s.id
  LEFT JOIN "Lesson" l ON l."subjectId" = s.id
  GROUP BY s."nameUr" ORDER BY COUNT(l.id) DESC, s."nameUr" LIMIT 15`);

await q('Books whose titleUr contains foundations candidates', `
  SELECT b."titleUr", COALESCE(a."nameUr",'?'), b."verificationStatus", b."copyrightStatus"
  FROM "Book" b LEFT JOIN "Author" a ON a.id = b."authorId"
  WHERE b."titleUr" LIKE '%تمہید%' OR b."titleUr" LIKE '%اساس%' OR b."titleUr" LIKE '%ابتدائی%'
  ORDER BY b."titleUr"`);

await c.end();
