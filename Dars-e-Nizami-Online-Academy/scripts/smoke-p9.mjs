#!/usr/bin/env node
/**
 * Prompt 9 Phase-1 smoke test — the complete exam workflow through the real
 * APIs + embedded PostgreSQL: question bank → review → exam assembly →
 * attempt (start/autosave/submit) → auto-grading → teacher grading →
 * finalisation → certificate auto-issue + public verify. Uses the dev
 * super-admin fixture + a fresh student account.
 */
const BASE = "http://127.0.0.1:3000";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };
const RUN = Date.now();
const STUDENT = {
  email: `p9smoke.${RUN}@dars-e-nizami.local`,
  password: "Test#Pass#2026x",
  displayName: "P9 Smoke",
};

const results = [];
const ok = (name, extra = "") => results.push(["PASS", name, extra]);
const fail = (name, extra) => results.push(["FAIL", name, extra]);
const step = async (name, fn) => {
  try {
    const extra = await fn();
    ok(name, extra ?? "");
  } catch (e) {
    fail(name, e.message?.slice(0, 300) ?? String(e));
  }
};

function client() {
  let cookie = "";
  return {
    async call(method, path, body) {
      const res = await fetch(`${BASE}${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(cookie ? { cookie } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        redirect: "manual",
      });
      const setCookie = res.headers.get("set-cookie");
      if (setCookie) cookie = setCookie.split(";")[0];
      const text = await res.text();
      let json = null;
      try { json = JSON.parse(text); } catch { /* html */ }
      return { status: res.status, json, text };
    },
  };
}

async function cleanup() {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const { Client } = require("/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/pg");
  const c = new Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
  await c.connect();
  await c.query(`DELETE FROM "StudentAnswer" WHERE "questionId" IN (SELECT id FROM "Question" WHERE "learningObjectiveUr" = $$p9-smoke$$)`);
  await c.query(`DELETE FROM "StudentAttempt" WHERE "examinationId" IN (SELECT id FROM "Examination" WHERE "titleUr" LIKE $$پرومٹ ۹ اسموک٪$$)`);
  await c.query(`DELETE FROM "Certificate" WHERE "examinationId" IN (SELECT id FROM "Examination" WHERE "titleUr" LIKE $$پرومٹ ۹ اسموک٪$$)`);
  await c.query(`DELETE FROM "Examination" WHERE "titleUr" LIKE $$پرومٹ ۹ اسموک٪$$`);
  await c.query(`DELETE FROM "Question" WHERE "learningObjectiveUr" = $$p9-smoke$$`);
  await c.query(`DELETE FROM "User" WHERE email LIKE $$p9smoke.٪@dars-e-nizami.local$$`);
  await c.end();
}

const admin = client();
const student = client();
await cleanup();

const created = { mcqQuestionId: null, rubricQuestionId: null, examId: null, examSlug: `p9-smoke-${RUN}` };

await step("admin login", async () => {
  const r = await admin.call("POST", "/api/auth/login", ADMIN);
  if (r.status !== 200 || !r.json?.ok) throw new Error(`status ${r.status}: ${r.text.slice(0, 120)}`);
});

await step("student registers", async () => {
  const r = await student.call("POST", "/api/auth/register", STUDENT);
  if (r.status !== 200 && r.status !== 201) throw new Error(`status ${r.status}: ${r.text.slice(0, 120)}`);
});

await step("bank: create MCQ question (AUTO)", async () => {
  const r = await admin.call("POST", "/api/admin/exams", {
    type: "MCQ",
    bodyUr: "«ضَرَبَ» کس قسم کا فعل ہے؟",
    options: [
      { optionTextUr: "فعل ماضی", isCorrect: true },
      { optionTextUr: "فعل مضارع", isCorrect: false },
    ],
    difficultyLevel: 1,
    gradingMode: "AUTO",
    learningObjectiveUr: "p9-smoke",
    correctAnswer: { index: 0 },
    explanationUr: "ضَرَبَ گزرا ہوا کام ظاہر کرتا ہے — فعل ماضی۔",
  });
  if (r.status !== 201 || !r.json?.ok) throw new Error(`status ${r.status}: ${JSON.stringify(r.json).slice(0, 200)}`);
  created.mcqQuestionId = r.json.data.question.id;
  return `id=${created.mcqQuestionId}`;
});

await step("bank: create SHORT_ANSWER question (RUBRIC)", async () => {
  const r = await admin.call("POST", "/api/admin/exams", {
    type: "SHORT_ANSWER",
    bodyUr: "مصدر کی تعریف اپنے الفاظ میں لکھیے۔",
    difficultyLevel: 2,
    gradingMode: "RUBRIC",
    learningObjectiveUr: "p9-smoke",
    explanationUr: "مصدر وہ اسم ہے جو فعل کے واقع ہونے کو بغیر زمانے کے ظاہر کرے۔",
  });
  if (r.status !== 201 || !r.json?.ok) throw new Error(`status ${r.status}: ${JSON.stringify(r.json).slice(0, 200)}`);
  created.rubricQuestionId = r.json.data.question.id;
  return `id=${created.rubricQuestionId}`;
});

await step("review: approve both questions", async () => {
  for (const qid of [created.mcqQuestionId, created.rubricQuestionId]) {
    const r = await admin.call("PATCH", "/api/admin/exams/questions", {
      questionId: qid,
      reviewStatus: "APPROVED",
    });
    if (r.status !== 200 || !r.json?.ok) throw new Error(`status ${r.status}: ${JSON.stringify(r.json).slice(0, 150)}`);
  }
  return "both APPROVED";
});

await step("assembly: create SUBJECT-scope exam with slug + marks", async () => {
  const r = await admin.call("PUT", "/api/admin/exams", {
    scope: "SUBJECT",
    titleUr: `پرومٹ ۹ اسموک امتحان ${RUN}`,
    timeLimitMinutes: 10,
    totalMarks: 10,
    passingScore: 6,
    maxAttempts: 3,
    slug: created.examSlug,
    shuffleQuestions: true,
    shuffleOptions: true,
    questionIds: [created.mcqQuestionId, created.rubricQuestionId],
    marks: { [created.mcqQuestionId]: 6, [created.rubricQuestionId]: 4 },
  });
  if (r.status !== 201 || !r.json?.ok) throw new Error(`status ${r.status}: ${JSON.stringify(r.json).slice(0, 200)}`);
  created.examId = r.json.data.exam.id;
  return `slug=${created.examSlug}`;
});

await step("assembly rejects unapproved questions", async () => {
  const r = await admin.call("POST", "/api/admin/exams", {
    type: "TRUE_FALSE",
    bodyUr: "اسموک — غیر منظور سوال",
    gradingMode: "AUTO",
    correctAnswer: { index: 0 },
    explanationUr: "smoke",
  });
  const unapproved = r.json?.data?.question?.id;
  if (!unapproved) throw new Error("create failed");
  const e = await admin.call("PUT", "/api/admin/exams", {
    scope: "LESSON",
    titleUr: "غیر منظور سوالوں والا امتحان",
    timeLimitMinutes: 5,
    totalMarks: 1,
    passingScore: 1,
    questionIds: [unapproved],
  });
  if (e.status === 201) throw new Error("unapproved question was ACCEPTED — rule #19 violation");
  return "rejected as expected";
});

await step("student starts attempt (no answer-key leak)", async () => {
  const r = await student.call("POST", `/api/exams/${created.examSlug}`);
  if (r.status !== 201 && r.status !== 200) throw new Error(`status ${r.status}: ${JSON.stringify(r.json).slice(0, 200)}`);
  const payload = JSON.stringify(r.json);
  if (payload.includes("isCorrect") || payload.includes("correctAnswer") || payload.includes("explanationUr")) {
    throw new Error("ANSWER KEY LEAKED in start payload");
  }
  const answers = r.json.data.attempt.answers;
  if (answers.length !== 2) throw new Error(`expected 2 questions, got ${answers.length}`);
  if (!r.json.data.attempt.expiresAt) throw new Error("no expiresAt (timer not enforced server-side)");
  return "2 questions, key-free, expiresAt set";
});

await step("autosave works", async () => {
  const r = await student.call("PATCH", `/api/exams/${created.examSlug}`, {
    answers: [{ questionId: created.mcqQuestionId, answer: { index: 0 } }],
  });
  if (r.status !== 200 || !r.json?.ok) throw new Error(`status ${r.status}: ${JSON.stringify(r.json).slice(0, 200)}`);
  return "saved 1 answer";
});

await step("submit: auto-grade + rubric pending", async () => {
  const r = await student.call("PUT", `/api/exams/${created.examSlug}`, {
    answers: [
      { questionId: created.mcqQuestionId, answer: { index: 0 } },
      { questionId: created.rubricQuestionId, answer: { text: "مصدر وہ اسم ہے جو فعل کے ہونے کو بغیر زمانے کے بتائے۔" } },
    ],
  });
  if (r.status !== 200 || !r.json?.ok) throw new Error(`status ${r.status}: ${JSON.stringify(r.json).slice(0, 250)}`);
  const res = r.json.data.result;
  if (res.status !== "SUBMITTED") throw new Error(`expected SUBMITTED (rubric pending), got ${res.status}`);
  if (res.score !== null) throw new Error(`expected null score while rubric pending, got ${res.score}`);
  return "status=SUBMITTED, awaiting teacher";
});

await step("teacher grades the rubric answer → attempt finalises", async () => {
  const rv = await student.call("GET", `/api/exams/${created.examSlug}`);
  const last = rv.json?.data?.lastResult;
  if (!last) throw new Error("no lastResult");
  const rubric = last.perQuestion.find((q) => q.gradingMode === "RUBRIC");
  if (!rubric?.answerId) throw new Error("no answerId on rubric question");
  const g = await admin.call("POST", "/api/admin/grading", {
    answerId: rubric.answerId,
    teacherScore: 4,
    teacherFeedbackUr: "بہترین تعریف — درست اور مکمل۔",
  });
  if (g.status !== 200 || !g.json?.ok) throw new Error(`status ${g.status}: ${JSON.stringify(g.json).slice(0, 200)}`);
  const fin = g.json.data.attempt;
  if (fin.status !== "GRADED") throw new Error(`expected GRADED, got ${fin.status}`);
  if (fin.score !== 10) throw new Error(`expected score 10 (6 auto + 4 teacher), got ${fin.score}`);
  if (fin.passed !== true) throw new Error("expected passed=true");
  return "GRADED, score 10/10, passed";
});

await step("certificate auto-issued for the passed SUBJECT exam", async () => {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const { Client } = require("/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/pg");
  const c = new Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
  await c.connect();
  const r = await c.query(
    `SELECT serial, "scopeType" FROM "Certificate" WHERE "userId" = (SELECT id FROM "User" WHERE email = $1)`,
    [STUDENT.email],
  );
  await c.end();
  if (r.rows.length !== 1) throw new Error(`expected 1 certificate, got ${r.rows.length}`);
  created.serial = r.rows[0].serial;
  if (r.rows[0].scopeType !== "SUBJECT") throw new Error(`expected SUBJECT, got ${r.rows[0].scopeType}`);
  return `serial=${created.serial}`;
});

await step("retake limit enforced (maxAttempts=3)", async () => {
  // 1 used; two more allowed, then blocked
  for (let i = 2; i <= 3; i++) {
    const s = await student.call("POST", `/api/exams/${created.examSlug}`);
    if (s.status !== 201) throw new Error(`attempt ${i} start failed: ${s.status}`);
    const sub = await student.call("PUT", `/api/exams/${created.examSlug}`, {
      answers: [
        { questionId: created.mcqQuestionId, answer: { index: 1 } },
        { questionId: created.rubricQuestionId, answer: { text: "دوبارہ" } },
      ],
    });
    if (sub.status !== 200) throw new Error(`attempt ${i} submit failed: ${sub.status}`);
  }
  const blocked = await student.call("POST", `/api/exams/${created.examSlug}`);
  if (blocked.status !== 409 || blocked.json?.code !== "RETAKE_LIMIT") {
    throw new Error(`expected 409 RETAKE_LIMIT, got ${blocked.status} ${JSON.stringify(blocked.json).slice(0, 120)}`);
  }
  return "4th start blocked with RETAKE_LIMIT";
});

await step("attempt history (GET /api/exams) lists 3 attempts", async () => {
  const r = await student.call("GET", "/api/exams");
  if (r.status !== 200 || !r.json?.ok) throw new Error(`status ${r.status}`);
  const exam = r.json.data.exams.find((e) => e.slug === created.examSlug);
  if (!exam) throw new Error("exam not in list");
  if (exam.attemptsUsed !== 3) throw new Error(`attemptsUsed=${exam.attemptsUsed}`);
  if (!exam.hasPassed) throw new Error("hasPass should be true");
  return "3 attempts, hasPassed=true";
});

console.log("\n===== P9 PHASE-1 SMOKE =====");
for (const [status, name, extra] of results) console.log(`${status === "PASS" ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`);
const passed = results.filter((r) => r[0] === "PASS").length;
console.log(`${passed}/${results.length} passed`);
if (passed !== results.length) process.exit(1);
