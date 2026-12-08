#!/usr/bin/env node
// db-inspect-p11.mjs — Prompt 11 DB verification (curriculum mapping state)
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
await q("mapped chapters per programme", `
  SELECT p."titleUr", COUNT(DISTINCT mc.id) AS mapped_chapters
  FROM "CurriculumProgram" p
  LEFT JOIN "AcademicYear" y ON y."programId" = p.id
  LEFT JOIN "ProgramSubjectMapping" m ON m."academicYearId" = y.id
  LEFT JOIN "ProgramBookMapping" bm ON bm."subjectMappingId" = m.id
  LEFT JOIN "MappedChapter" mc ON mc."bookMappingId" = bm.id
  GROUP BY p.id, p."titleUr" ORDER BY MIN(p."familyKey"), p."variantKey";`);

await q("eight-year versions + authority", `
  SELECT v."versionLabel", v.status, i."nameEn" AS inst, a."verificationStatus"
  FROM "CurriculumVersion" v
  LEFT JOIN "CurriculumAuthority" a ON a.id = v."authorityId"
  LEFT JOIN "Institution" i ON i.id = a."institutionId"
  WHERE v."programId" = (SELECT id FROM "CurriculumProgram" WHERE "familyKey"='C' AND "variantKey"='EIGHT_YEAR');`);

await q("coverage statements present", `
  SELECT "familyKey", "variantKey", covered IS NOT NULL AS has_covered, notcovered IS NOT NULL AS has_notcovered
  FROM (SELECT "familyKey", "variantKey", "coveredScopeUr" AS covered, "notCoveredUr" AS notcovered FROM "CurriculumProgram") t
  ORDER BY "familyKey", "variantKey";`);

await q("editions", `
  SELECT b.slug, e."editionLabel", pub."nameUr" AS publisher, e."volumeCount"
  FROM "BookEdition" e JOIN "Book" b ON b.id = e."bookId" LEFT JOIN "Publisher" pub ON pub.id = e."publisherId";`);

await q("chapters verified-source links", `
  SELECT b.slug, COUNT(c.id) AS chapters, COUNT(c."verifiedSourceEditionId") AS with_edition_link
  FROM "BookChapter" c JOIN "Book" b ON b.id = c."bookId" GROUP BY b.slug ORDER BY b.slug;`);
await client.end();
