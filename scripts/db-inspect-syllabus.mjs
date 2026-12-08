#!/usr/bin/env node
/**
 * db-inspect-syllabus.mjs — inspect the current DB state relevant to the two
 * Release-1 courses (Arabic Foundations / زبانِ عربی and Mizan al-Sarf / علمِ صرف):
 * subjects, year mappings across all 5 programme variants, books, authors,
 * chapters, modules, lessons, glossary, exams.
 */
import pg from "../pgenv/node_modules/pg/lib/index.js";

const c = new pg.Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
await c.connect();

const q = async (label, sql) => {
  console.log(`\n=== ${label}`);
  try {
    const r = await c.query(sql);
    console.log(JSON.stringify(r.rows, null, 1));
  } catch (e) {
    console.log("ERROR:", e.message);
  }
};

await q(
  "Arabic + Sarf subjects",
  `SELECT slug, "nameUr", "nameAr", "nameEn", "groupKey" FROM "Subject"
   WHERE slug IN ('arabic-language','ilm-us-sarf','ilm-un-nahw') OR "nameUr" IN ('زبانِ عربی','علمِ صرف','علمِ نحو')
   ORDER BY slug;`,
);

await q(
  "Year mappings of Arabic + Sarf subjects across programmes",
  `SELECT p."familyKey"||'/'||p."variantKey" AS programme, y."yearNumber", y."stageId" IS NOT NULL AS staged,
          s.slug AS subject, m."learningHours", left(m."objectivesUr", 60) AS objectives,
          left(m."assessmentRequirementsUr", 60) AS assessment
   FROM "ProgramSubjectMapping" m
   JOIN "AcademicYear" y ON y.id = m."academicYearId"
   JOIN "CurriculumProgram" p ON p.id = y."programId"
   JOIN "Subject" s ON s.id = m."subjectId"
   WHERE s.slug IN ('arabic-language','ilm-us-sarf','ilm-un-nahw')
   ORDER BY p."familyKey", p."variantKey", y."yearNumber", s.slug;`,
);

await q(
  "Books of Arabic + Sarf subjects",
  `SELECT b.slug, b."titleAr", b."titleUr", b."titleEn", a."nameUr" AS author, b."copyrightStatus",
          b."verificationStatus", b."verificationNoteUr", b."originalLanguage"
   FROM "Book" b JOIN "Author" a ON a.id = b."authorId"
   WHERE b."subjectId" IN (SELECT id FROM "Subject" WHERE slug IN ('arabic-language','ilm-us-sarf'))
   ORDER BY b.slug;`,
);

await q(
  "Mizan al-Sarf book row (any subject)",
  `SELECT b.slug, b."titleAr", b."titleUr", b."titleEn", a."nameUr" AS author, a."nameAr", a."deathYear",
          b."subjectId", s.slug AS subject_slug, b."copyrightStatus", b."verificationStatus", b.id
   FROM "Book" b JOIN "Author" a ON a.id = b."authorId" LEFT JOIN "Subject" s ON s.id = b."subjectId"
   WHERE b."titleUr" ILIKE '%میزان%' OR b."titleAr" ILIKE '%ميزان%' OR b."titleAr" ILIKE '%میزان%'
      OR b.slug ILIKE '%mizan%' OR b."titleEn" ILIKE '%mizan%';`,
);

await q(
  "Chapters of mizan-al-sarf (order, titles, verified source)",
  `SELECT bc."orderIndex", bc."titleAr", bc."titleUr", bc."verifiedSourceEditionId"
   FROM "BookChapter" bc JOIN "Book" b ON b.id = bc."bookId"
   WHERE b.slug = 'mizan-al-sarf' ORDER BY bc."orderIndex";`,
);

await q(
  "Book mappings for Arabic/Sarf subject mappings (which programmes prescribe which books)",
  `SELECT p."familyKey"||'/'||p."variantKey" AS programme, y."yearNumber", s.slug AS subject, b.slug AS book,
          pbm."isPrimary", pbm."orderIndex", left(pbm."objectivesUr", 70) AS scope
   FROM "ProgramBookMapping" pbm
   JOIN "ProgramSubjectMapping" m ON m.id = pbm."subjectMappingId"
   JOIN "AcademicYear" y ON y.id = m."academicYearId"
   JOIN "CurriculumProgram" p ON p.id = y."programId"
   JOIN "Subject" s ON s.id = m."subjectId"
   JOIN "Book" b ON b.id = pbm."bookId"
   WHERE s.slug IN ('arabic-language','ilm-us-sarf')
   ORDER BY p."familyKey", p."variantKey", y."yearNumber", s.slug, pbm."orderIndex";`,
);

await q(
  "Modules + lessons for the two books (mizan / arabic foundations)",
  `SELECT b.slug AS book, mo."orderIndex" AS module_order, mo."titleUr" AS module_title,
          l."uniqueLessonCode", l."orderIndex", l."titleUr", l."estimatedDurationMinutes",
          l."publicationStatus", l."chapterId"
   FROM "Lesson" l
   JOIN "Book" b ON b.id = l."bookId"
   LEFT JOIN "Module" mo ON mo.id = l."moduleId"
   WHERE b.slug IN ('mizan-al-sarf','arabic-foundations')
   ORDER BY b.slug, mo."orderIndex" NULLS LAST, l."orderIndex";`,
);

await q(
  "Counts: chapters, modules, lessons, glossary, exams, questions",
  `SELECT (SELECT count(*) FROM "BookChapter") AS chapters_total,
          (SELECT count(*) FROM "Module") AS modules_total,
          (SELECT count(*) FROM "Lesson") AS lessons_total,
          (SELECT count(*) FROM "GlossaryEntry") AS glossary_total,
          (SELECT count(*) FROM "Examination") AS exams_total,
          (SELECT count(*) FROM "Question") AS questions_total;`,
);

await c.end();
