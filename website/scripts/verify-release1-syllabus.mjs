#!/usr/bin/env node
/**
 * verify-release1-syllabus.mjs — audit the Release-1 syllabus state in the DB:
 * chapters, topics, modules, lessons (published vs planned), per-programme
 * coverage, book mappings, versions. Prints the Part-12 audit figures.
 */
import pg from "../../pgenv/node_modules/pg/lib/index.js";

const c = new pg.Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
await c.connect();

const rows = async (sql) => (await c.query(sql)).rows;

console.log("=== 1. Mizan chapters (final order, topics, lessons) ===");
for (const r of await rows(`
  SELECT bc."orderIndex", bc."titleUr", bc."titleAr" IS NULL AS no_ar,
         jsonb_array_length(bc."requiredTopicsUr") AS topics,
         count(l.id) FILTER (WHERE l."publicationStatus"='PUBLISHED') AS published,
         count(l.id) FILTER (WHERE l."publicationStatus"='DRAFT') AS draft
  FROM "BookChapter" bc
  JOIN "Book" b ON b.id = bc."bookId"
  LEFT JOIN "Lesson" l ON l."chapterId" = bc.id AND l."deletedAt" IS NULL
  WHERE b.slug = 'mizan-as-sarf'
  GROUP BY bc.id ORDER BY bc."orderIndex"`)) {
  console.log(`CH${r.orderIndex} | ${r.topics} topics | pub=${r.published} draft=${r.draft} | ${r.titleUr}`);
}

console.log("\n=== 2. Arabic Foundations chapters ===");
for (const r of await rows(`
  SELECT bc."orderIndex", bc."titleUr", jsonb_array_length(bc."requiredTopicsUr") AS topics,
         count(l.id) AS planned
  FROM "BookChapter" bc
  JOIN "Book" b ON b.id = bc."bookId"
  LEFT JOIN "Lesson" l ON l."chapterId" = bc.id AND l."deletedAt" IS NULL
  WHERE b.slug = 'arabic-foundations'
  GROUP BY bc.id ORDER BY bc."orderIndex"`)) {
  console.log(`CH${r.orderIndex} | ${r.topics} topics | planned=${r.planned} | ${r.titleUr}`);
}

console.log("\n=== 3. Modules ===");
for (const r of await rows(`
  SELECT b.slug, m."orderIndex", m."titleUr", count(l.id) AS lessons
  FROM "Module" m JOIN "Book" b ON b.id = m."bookId"
  LEFT JOIN "Lesson" l ON l."moduleId" = m.id
  GROUP BY m.id, b.slug ORDER BY b.slug, m."orderIndex"`)) {
  console.log(`${r.slug} M${r.orderIndex} | ${r.lessons} lessons | ${r.titleUr}`);
}

console.log("\n=== 4. Lesson status counts ===");
for (const r of await rows(`
  SELECT b.slug, l."publicationStatus", count(*) AS n, sum(l."estimatedDurationMinutes") AS minutes
  FROM "Lesson" l JOIN "Book" b ON b.id = l."bookId"
  WHERE b.slug IN ('mizan-as-sarf','arabic-foundations')
  GROUP BY b.slug, l."publicationStatus" ORDER BY b.slug, l."publicationStatus"`)) {
  console.log(`${r.slug} | ${r.publicationStatus} | ${r.n} lessons | ${r.minutes} min`);
}

console.log("\n=== 5. Per-programme coverage (independence check) ===");
for (const r of await rows(`
  SELECT p."familyKey"||'/'||p."variantKey" AS prog, y."yearNumber" AS yr, b.slug AS book,
         count(mc.id) AS chapters
  FROM "MappedChapter" mc
  JOIN "ProgramBookMapping" pbm ON pbm.id = mc."bookMappingId"
  JOIN "ProgramSubjectMapping" m ON m.id = pbm."subjectMappingId"
  JOIN "AcademicYear" y ON y.id = m."academicYearId"
  JOIN "CurriculumProgram" p ON p.id = y."programId"
  JOIN "Book" b ON b.id = pbm."bookId"
  WHERE b.slug IN ('mizan-as-sarf','arabic-foundations')
  GROUP BY prog, yr, b.slug, p."familyKey", p."variantKey"
  ORDER BY b.slug, p."familyKey", p."variantKey", yr`)) {
  console.log(`${r.book} | ${r.prog} Y${r.yr} | ${r.chapters} chapters`);
}

console.log("\n=== 6. Topic coverage vs required (mizan) ===");
const covered = await rows(`
  SELECT l."uniqueLessonCode", jsonb_array_length(l."coveredTopicsUr") AS covered
  FROM "Lesson" l WHERE l."coveredTopicsUr" IS NOT NULL ORDER BY 1`);
for (const r of covered) console.log(`${r.uniqueLessonCode}: ${r.covered} topics covered`);

console.log("\n=== 7. CurriculumVersions (Release-1) ===");
for (const r of await rows(`
  SELECT p."familyKey"||'/'||p."variantKey" AS prog, v."versionLabel", v.status
  FROM "CurriculumVersion" v JOIN "CurriculumProgram" p ON p.id = v."programId"
  WHERE v."versionLabel" = 'ریلیز-۱: تفصیلی نصاب' ORDER BY prog`)) {
  console.log(`${r.prog} | ${r.versionLabel} | ${r.status}`);
}

console.log("\n=== 8. Assessment notes appended ===");
for (const r of await rows(`
  SELECT p."familyKey"||'/'||p."variantKey" AS prog, y."yearNumber" AS yr, s.slug,
         (m."assessmentRequirementsUr" LIKE '%ریلیز-۱%') AS has_plan
  FROM "ProgramSubjectMapping" m
  JOIN "AcademicYear" y ON y.id = m."academicYearId"
  JOIN "CurriculumProgram" p ON p.id = y."programId"
  JOIN "Subject" s ON s.id = m."subjectId"
  WHERE s.slug IN ('arabic-language','ilm-us-sarf') AND m."assessmentRequirementsUr" LIKE '%ریلیز-۱%'
  ORDER BY s.slug, prog, yr`)) {
  console.log(`${s_slug(r)} | ${r.prog} Y${r.yr} | plan: ${r.has_plan}`);
}
function s_slug(r) { return r.slug; }

console.log("\n=== 9. Preservation: original published lessons intact ===");
for (const r of await rows(`
  SELECT l."uniqueLessonCode", l."publicationStatus", l."academicReviewStatus",
         l."languageReviewStatus", count(lb.id) AS blocks
  FROM "Lesson" l LEFT JOIN "LessonBlock" lb ON lb."lessonId" = l.id
  WHERE l."uniqueLessonCode" LIKE 'SARF-MZ-CH01%' OR l."uniqueLessonCode" LIKE 'SARF-MZ-CH02%'
  GROUP BY l.id ORDER BY 1`)) {
  console.log(`${r.uniqueLessonCode} | ${r.publicationStatus} | acad:${r.academicReviewStatus} lang:${r.languageReviewStatus} | ${r.blocks} blocks`);
}

console.log("\n=== 10. Totals ===");
const t = (await rows(`
  SELECT
   (SELECT count(*) FROM "BookChapter" bc JOIN "Book" b ON b.id=bc."bookId" WHERE b.slug='mizan-as-sarf') AS mizan_ch,
   (SELECT count(*) FROM "BookChapter" bc JOIN "Book" b ON b.id=bc."bookId" WHERE b.slug='arabic-foundations') AS af_ch,
   (SELECT count(*) FROM "Module") AS modules,
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='mizan-as-sarf') AS mizan_ls,
   (SELECT count(*) FROM "Lesson" l JOIN "Book" b ON b.id=l."bookId" WHERE b.slug='arabic-foundations') AS af_ls,
   (SELECT count(*) FROM "MappedChapter") AS mapped,
   (SELECT count(*) FROM "CurriculumVersion" WHERE "versionLabel"='ریلیز-۱: تفصیلی نصاب') AS versions`))[0];
console.log(t);

await c.end();
