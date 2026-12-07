const { Client } = require("/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/pg");
const c = new Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
(async () => {
  await c.connect();
  const q = async (t, v = []) => (await c.query(t, v)).rows;
  console.log("EXAM:", JSON.stringify(await q(`SELECT "id","scope","slug","titleUr","status","timeLimitMinutes","totalMarks","passingScore","maxAttempts","chapterId","bookId","subjectId","lessonId","curriculumProgramId","academicYearId","questionSelection","shuffleQuestions","shuffleOptions","retakePolicyUr" FROM "Examination" WHERE id='prompt8-chapter-exam'`)));
  console.log("BOOKMAP:", JSON.stringify(await q(`
    SELECT psm."programId", p."titleUr" AS program, p."familyKey", p."variantKey", pbm."id" AS bookMappingId, pbm."isPrimary"
    FROM "ProgramBookMapping" pbm
    JOIN "ProgramSubjectMapping" psm ON psm."id"=pbm."subjectMappingId"
    JOIN "CurriculumProgram" p ON p."id"=psm."programId"
    WHERE pbm."bookId"=(SELECT "bookId" FROM "Lesson" WHERE "uniqueLessonCode"='SARF-MZ-CH01-L01')`)));
  console.log("YEARMAP:", JSON.stringify(await q(`
    SELECT y."id", y."programId", y."yearNumber", y."titleUr", p."familyKey", p."variantKey", p."titleUr" AS program
    FROM "AcademicYear" y JOIN "CurriculumProgram" p ON p."id"=y."programId"
    WHERE p."id" IN (SELECT psm."programId" FROM "ProgramBookMapping" pbm JOIN "ProgramSubjectMapping" psm ON psm."id"=pbm."subjectMappingId"
      WHERE pbm."bookId"=(SELECT "bookId" FROM "Lesson" WHERE "uniqueLessonCode"='SARF-MZ-CH01-L01')) AND y."yearNumber"=1`)));
  await c.end();
})().catch(e => { console.error(e.message); process.exit(1); });
