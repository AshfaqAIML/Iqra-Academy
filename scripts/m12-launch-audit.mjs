// m12-launch-audit.mjs — Prompt 13 (M12) database audit: programmes (Part 3),
// educational content (Part 5), review-status honesty (Part 6) and the real
// per-programme figures for the final report (Part 9). All numbers come from
// the live darsacademy database — nothing is hardcoded or inflated.
import pg from "../pgenv/node_modules/pg/lib/index.js";
import fs from "node:fs";

const client = new pg.Client({
  host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy",
});
await client.connect();
const q = async (sql, params) => (await client.query(sql, params)).rows;

const out = { generatedAt: new Date().toISOString(), parts: {} };

/* ---------- Part 3: programmes ---------- */
// slugs are derived from familyKey|variantKey (routing, not data) — same map
// as src/server/queries/catalog.ts PROGRAMME_SLUGS
const PROGRAMME_SLUGS = {
  "A|STANDARD": "three-year", "B|STANDARD": "five-year",
  "C|SEVEN_YEAR": "seven-year", "C|EIGHT_YEAR": "eight-year",
  "D|STANDARD": "fifteen-year",
};
const pcols = (await q(`SELECT column_name FROM information_schema.columns
  WHERE table_name='CurriculumProgram'`)).map(r => r.column_name);
const pSelect = ["id"].concat(pcols.filter(c => !["id","createdAt","updatedAt","deletedAt"].includes(c))).map(c => `"${c}"`).join(", ");
const programs2 = await q(`SELECT ${pSelect} FROM "CurriculumProgram" WHERE "deletedAt" IS NULL ORDER BY "familyKey", "variantKey"`);
for (const p of programs2) p.slug = PROGRAMME_SLUGS[`${p.familyKey}|${p.variantKey}`] ?? `${p.familyKey}-${p.variantKey}`.toLowerCase();

const perProgram = [];
for (const p of programs2) {
  const years = await q(`SELECT y.id, y."yearNumber", y."titleUr", s."titleUr" AS stage
    FROM "AcademicYear" y LEFT JOIN "AcademicStage" s ON s.id = y."stageId"
    WHERE y."programId" = $1 ORDER BY y."yearNumber"`, [p.id]);
  const yearIds = years.map(y => y.id);
  const mappings = yearIds.length
    ? await q(`SELECT m.id, m."subjectId", s."nameUr" AS subject
        FROM "ProgramSubjectMapping" m JOIN "Subject" s ON s.id = m."subjectId"
        WHERE m."academicYearId" = ANY($1::text[])`, [yearIds])
    : [];
  const mappingIds = mappings.map(m => m.id);
  const bookMaps = mappingIds.length
    ? await q(`SELECT bm."bookId", b."titleUr" AS title FROM "ProgramBookMapping" bm
        JOIN "Book" b ON b.id = bm."bookId" WHERE bm."subjectMappingId" = ANY($1::text[])`, [mappingIds])
    : [];
  const bookIds = [...new Set(bookMaps.map(b => b.bookId))];
  const chapters = bookIds.length
    ? await q(`SELECT id, "titleUr" FROM "BookChapter" WHERE "bookId" = ANY($1::text[]) AND "deletedAt" IS NULL`, [bookIds])
    : [];
  const lessons = bookIds.length
    ? await q(`SELECT "publicationStatus", "academicReviewStatus" FROM "Lesson"
        WHERE "bookId" = ANY($1::text[])`, [bookIds])
    : [];
  const published = lessons.filter(l => l.publicationStatus === "PUBLISHED").length;
  const drafts = lessons.filter(l => l.publicationStatus !== "PUBLISHED").length;
  const prereqs = mappingIds.length
    ? await q(`SELECT count(*)::int AS n FROM "Prerequisite" WHERE "mappingId" = ANY($1::text[])`, [mappingIds])
    : [{ n: 0 }];
  const authority = await q(`SELECT a."authorityType", a."verificationStatus", a."evidenceUr"
    FROM "CurriculumAuthority" a JOIN "CurriculumVersion" v ON v."authorityId" = a.id
    WHERE v."programId" = $1 AND v.status = 'ACTIVE' LIMIT 1`, [p.id]);
  perProgram.push({
    slug: p.slug, nameUr: p.titleUr, years: years.length,
    stages: new Set(years.map(y => y.stage).filter(Boolean)).size,
    subjects: mappings.length, books: bookIds.length, chapters: chapters.length,
    requiredLessons: lessons.length, published, draft: drafts,
    reviewed: lessons.filter(l => l.academicReviewStatus === "APPROVED").length,
    completionPct: lessons.length ? Math.round(published / lessons.length * 100) : 0,
    prerequisites: prereqs[0].n,
    yearStageSeq: years.map(y => `${y.yearNumber}:${y.stage}`),
    authority: authority[0] ?? null,  });
}
out.parts.programmes = perProgram;

// independence (R5): 7y vs 8y must differ structurally
const p7 = perProgram.find(p => p.slug.includes("seven"));
const p8 = perProgram.find(p => p.slug.includes("eight"));
out.parts.independence = {
  sevenVsEightYearsDifferent: p7.years !== p8.years || JSON.stringify(p7.yearStageSeq) !== JSON.stringify(p8.yearStageSeq),
  sevenSeq: p7.yearStageSeq, eightSeq: p8.yearStageSeq,
  // a year row has exactly one programId (FK) — sharing is structurally
  // impossible; verified anyway against the real ids:
  sharedYearIds: (await q(`SELECT count(*)::int AS n FROM "AcademicYear" a
    JOIN "CurriculumProgram" p7 ON p7.id = a."programId"
    JOIN "CurriculumProgram" p8 ON p8.id = a."programId"
    WHERE p7."familyKey" = 'C' AND p7."variantKey" = 'SEVEN_YEAR'
      AND p8."familyKey" = 'C' AND p8."variantKey" = 'EIGHT_YEAR'`))[0].n,
};

/* ---------- Part 5: content per book ---------- */
const books = await q(`SELECT b.id, b.slug, b."titleUr" AS title_ur,
  (SELECT count(*)::int FROM "BookChapter" c WHERE c."bookId"=b.id AND c."deletedAt" IS NULL) AS chapters,
  (SELECT count(*)::int FROM "Lesson" l WHERE l."bookId"=b.id) AS lessons,
  (SELECT count(*)::int FROM "Lesson" l WHERE l."bookId"=b.id AND l."publicationStatus"='PUBLISHED') AS published,
  (SELECT count(*)::int FROM "LessonBlock" k JOIN "Lesson" l ON l.id=k."lessonId" WHERE l."bookId"=b.id) AS blocks,
  (SELECT count(*)::int FROM "LessonBlock" k JOIN "Lesson" l ON l.id=k."lessonId" WHERE l."bookId"=b.id AND k.type='EXERCISE') AS exercises,
  (SELECT count(*)::int FROM "LessonBlock" k JOIN "Lesson" l ON l.id=k."lessonId" WHERE l."bookId"=b.id AND k.type='REFERENCE') AS references_,
  (SELECT count(*)::int FROM "LessonBlock" k JOIN "Lesson" l ON l.id=k."lessonId" WHERE l."bookId"=b.id AND k.type='ARABIC_PASSAGE') AS passages,
  (SELECT count(*)::int FROM "LessonBlock" k JOIN "Lesson" l ON l.id=k."lessonId" WHERE l."bookId"=b.id AND k.type='URDU_TRANSLATION') AS translations
  FROM "Book" b WHERE b."deletedAt" IS NULL ORDER BY b."titleUr"`);
// substantiality: Urdu words in explanation/summary blocks per lesson
const subst = await q(`SELECT l."uniqueLessonCode" AS code, l."titleUr" AS titleUr,
  sum(array_length(regexp_split_to_array(
    concat_ws(' ',
      coalesce((k.data->>'text'),''), coalesce((k.data->>'pointsUr'),''), coalesce((k.data->>'question'),''),
      coalesce((k.data->>'answer'),''), coalesce((k.data->>'explanationUr'),''), coalesce((k.data->>'bodyUr'),'')
    ), ' '), 1))::int AS words
  FROM "Lesson" l JOIN "LessonBlock" k ON k."lessonId"=l.id
  WHERE l."publicationStatus"='PUBLISHED'
  GROUP BY l.id, l."uniqueLessonCode", l."titleUr"`);
const words = subst.map(s => s.words).sort((a,b)=>a-b);
out.parts.content = {
  books: books.map(b => ({ ...b,
    avgBlocksPerLesson: b.lessons ? +(b.blocks / b.lessons).toFixed(1) : 0,
    exerciseCoverage: b.lessons ? +(b.exercises / b.lessons).toFixed(1) : 0 })),
  substantiality: {
    lessonsMeasured: words.length,
    minWords: words[0], medianWords: words[Math.floor(words.length/2)],
    avgWords: Math.round(words.reduce((a,c)=>a+c,0)/words.length),
    below600: subst.filter(s => s.words < 600).map(s => s.code),
  },
  passagePairing: (await q(`SELECT
    (SELECT count(*)::int FROM "ArabicPassage") AS passages,
    (SELECT count(*)::int FROM "UrduTranslation") AS translations,
    (SELECT count(*)::int FROM "ArabicPassage" p WHERE NOT EXISTS
      (SELECT 1 FROM "UrduTranslation" t WHERE t."arabicPassageId"=p.id)) AS unpaired`))[0],
};

/* ---------- missing topics (required vs covered) ---------- */
const topicRows = await q(`SELECT c.id, c."titleUr", c."requiredTopicsUr", l."coveredTopicsUr"
  FROM "BookChapter" c JOIN "Lesson" l ON l."chapterId"=c.id
  WHERE c."deletedAt" IS NULL`);
const chapterTopics = new Map();
for (const r of topicRows) {
  if (!chapterTopics.has(r.id)) chapterTopics.set(r.id, { titleUr: r.titleUr, required: [], covered: new Set() });
  const t = chapterTopics.get(r.id);
  const req = Array.isArray(r.requiredTopicsUr) ? r.requiredTopicsUr : [];
  if (req.length) t.required = req;
  for (const c of (r.coveredTopicsUr ?? [])) t.covered.add(c);
}
out.parts.missingTopics = [...chapterTopics.entries()]
  .map(([id, t]) => ({
    chapter: t.titleUr,
    missing: t.required.filter(r => !t.covered.has(r)),
  }))
  .filter(x => x.missing.length);

/* ---------- Part 6: review honesty ---------- */
out.parts.reviewStatus = {
  lessonsByStatus: await q(`SELECT "publicationStatus", "academicReviewStatus",
    "languageReviewStatus", "sourceVerificationStatus", count(*)::int AS n
    FROM "Lesson" GROUP BY 1,2,3,4`),
  reviewRecords: await q(`SELECT r.type, r.outcome, r."citationsVerified", r."urduTranslationVerified",
    count(*)::int AS n FROM "ContentReview" r GROUP BY 1,2,3,4`),
  reviewers: await q(`SELECT u.email, count(*)::int AS n FROM "ContentReview" r
    JOIN "User" u ON u.id=r."reviewerId" GROUP BY 1`),
  citationNotes: (await q(`SELECT count(*)::int AS n FROM "ReviewComment"
    WHERE "commentType"='CITATION_CHECK'`))[0].n,
  passagesByVerification: await q(`SELECT "verificationStatus", count(*)::int AS n
    FROM "ArabicPassage" GROUP BY 1`),
  scholarlyReferences: (await q(`SELECT "verificationStatus", count(*)::int AS n
    FROM "ScholarlyReference" GROUP BY 1`)),
};

/* ---------- platform context for the report ---------- */
out.parts.platform = {
  users: await q(`SELECT r."nameUr" AS name, count(DISTINCT ur."userId")::int AS n FROM "UserRole" ur
    JOIN "Role" r ON r.id=ur."roleId" GROUP BY r."nameUr" ORDER BY 2 DESC`),
  exams: (await q(`SELECT (SELECT count(*)::int FROM "Examination") AS total,
    (SELECT count(*)::int FROM "Examination" WHERE status='ACTIVE') AS active,
    (SELECT count(*)::int FROM "Question") AS questions,
    (SELECT count(*)::int FROM "QuestionOption") AS options,
    (SELECT count(*)::int FROM "AnswerKey") AS keys,
    (SELECT count(*)::int FROM "ExaminationResult") AS results`))[0],
  progress: (await q(`SELECT (SELECT count(*)::int FROM "Enrollment") AS enrollments,
    (SELECT count(*)::int FROM "LessonProgress" WHERE status='COMPLETED') AS lessonsCompleted,
    (SELECT count(*)::int FROM "LessonProgress" WHERE status='IN_PROGRESS') AS inProgress`))[0],
  library: (await q(`SELECT (SELECT count(*)::int FROM "Book" WHERE "deletedAt" IS NULL) AS books,
    (SELECT count(*)::int FROM "Author") AS authors,
    (SELECT count(*)::int FROM "GlossaryEntry") AS glossary,
    (SELECT count(*)::int FROM "VideoResource") AS videos,
    (SELECT count(*)::int FROM "Certificate") AS certificates`))[0],
};

await client.end();
fs.writeFileSync("/home/z/my-project/download/m12-audit-data.json", JSON.stringify(out, null, 2));

/* ---------- markdown summary ---------- */
const L = [];
L.push(`# M12 database audit — live figures (${out.generatedAt})`);
L.push(`\n## Programmes (Part 3) — independent verification`);
for (const p of perProgram)
  L.push(`- **${p.nameUr}** (${p.slug}): ${p.years} years · ${p.stages} stages · ${p.subjects} subjects · ${p.books} books · ${p.chapters} chapters · lessons ${p.published}/${p.requiredLessons} published (${p.completionPct}%) · prereqs ${p.prerequisites} · authority: ${p.authority ? `${p.authority.authorityType} [${p.authority.verificationStatus}]` : "— none —"}`);
L.push(`\n7y vs 8y structurally different: **${out.parts.independence.sevenVsEightYearsDifferent}**`);
L.push(`\n## Content (Part 5)`);
for (const b of out.parts.content.books)
  L.push(`- **${b.title_ur}**: ${b.chapters} chapters · ${b.lessons} lessons (${b.published} published) · ${b.blocks} blocks (${b.avgBlocksPerLesson}/lesson) · exercises ${b.exerciseCoverage}/lesson · passages ${b.passages} ↔ translations ${b.translations}`);
L.push(`Substantiality: ${out.parts.content.substantiality.lessonsMeasured} published lessons, words min ${out.parts.content.substantiality.minWords} / median ${out.parts.content.substantiality.medianWords} / avg ${out.parts.content.substantiality.avgWords}; below-600: ${out.parts.content.substantiality.below600.length ? out.parts.content.substantiality.below600.join(", ") : "none"}`);
L.push(`Passage pairing: ${JSON.stringify(out.parts.content.passagePairing)}`);
L.push(`\n## Missing topics: ${out.parts.missingTopics.length ? JSON.stringify(out.parts.missingTopics) : "none"}`);
L.push(`\n## Review status (Part 6)`);
for (const r of out.parts.reviewStatus.lessonsByStatus) L.push(`- lessons: ${JSON.stringify(r)}`);
for (const r of out.parts.reviewStatus.reviewRecords) L.push(`- reviews: ${JSON.stringify(r)}`);
for (const r of out.parts.reviewStatus.reviewers) L.push(`- reviewer: ${r.email} ×${r.n}`);
L.push(`CITATION_CHECK documentation notes: ${out.parts.reviewStatus.citationNotes}`);
L.push(`\n## Platform context`);
L.push(`- users: ${out.parts.platform.users.map(u => `${u.name}=${u.n}`).join(", ")}`);
L.push(`- exams: ${JSON.stringify(out.parts.platform.exams)}`);
L.push(`- progress: ${JSON.stringify(out.parts.platform.progress)}`);
L.push(`- library: ${JSON.stringify(out.parts.platform.library)}`);
const md = L.join("\n");
fs.writeFileSync("/home/z/my-project/download/m12-audit-summary.md", md);
console.log(md);
