#!/usr/bin/env node
/**
 * E2E spot-check for the ADMIN exam CMS UI (exam-CMS round).
 * Drives the exact JSON payloads the new admin form components build
 * (QuestionCreateForm / ExamBuilderForm / QuestionReviewForm /
 * GradeAnswerForm / CertificateForms) through the real HTTP APIs, then
 * cleans up every row it created (marker: learningObjectiveUr=admin-ui-e2e,
 * exam slug admin-ui-e2e-<ts>, student e2e-admin-ui-<ts>@…).
 *
 * Run from the repo root:  node /home/z/my-project/scripts/admin-ui-e2e.mjs
 */
const BASE = "http://127.0.0.1:3000";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };
const TS = Date.now();
const MARKER = "admin-ui-e2e";
const STU_EMAIL = `e2e-admin-ui-${TS}@dars-e-nizami.local`;

function client() {
  let cookie = "";
  return {
    async call(method, path, body) {
      const res = await fetch(BASE + path, {
        method,
        headers: {
          ...(body ? { "Content-Type": "application/json" } : {}),
          ...(cookie ? { cookie } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        redirect: "manual",
      });
      const setCookie = res.headers.get("set-cookie");
      if (setCookie) cookie = setCookie.split(";")[0];
      let json = null;
      try {
        json = await res.json();
      } catch {
        /* non-JSON (redirect) */
      }
      return { status: res.status, json };
    },
  };
}

const results = [];
function check(name, cond, extra = "") {
  results.push([cond ? "PASS" : "FAIL", name, extra]);
  if (!cond) process.exitCode = 1;
}

const admin = client();

// 0. dev super-admin login
{
  const r = await admin.call("POST", "/api/auth/login", ADMIN);
  check("dev-admin login", r.status === 200 && r.json?.ok, JSON.stringify(r.json).slice(0, 80));
}

// 1. QuestionCreateForm payload — MCQ (options + correctAnswer {index})
let mcqId, rubricId, examId, examSlug;
{
  const r = await admin.call("POST", "/api/admin/exams", {
    type: "MCQ",
    bodyUr: `آزمونی سوال MCQ — ${TS}`,
    difficultyLevel: 2,
    gradingMode: "AUTO",
    learningObjectiveUr: MARKER,
    options: [
      { optionTextUr: "پہلا", isCorrect: false },
      { optionTextUr: "دوسرا", isCorrect: true },
      { optionTextUr: "تیسرا", isCorrect: false },
      { optionTextUr: "چوتھا", isCorrect: false },
    ],
    correctAnswer: { index: 1 },
    explanationUr: "دوسرا متبادل درست ہے۔",
  });
  check("question create (MCQ, form payload)", r.status === 201 && r.json?.ok, JSON.stringify(r.json).slice(0, 120));
  mcqId = r.json?.data?.question?.id;
}

// 2. QuestionCreateForm payload — descriptive (RUBRIC, no key, guidance in explanationUr)
{
  const r = await admin.call("POST", "/api/admin/exams", {
    type: "SHORT_ANSWER",
    bodyUr: `آزمونی سوال مختصر جواب — ${TS}`,
    difficultyLevel: 3,
    gradingMode: "RUBRIC",
    learningObjectiveUr: MARKER,
    options: [],
    explanationUr: "جواب میں مصدر کی تعریف اور مثال دونوں دیکھی جائیں۔",
  });
  check("question create (RUBRIC, form payload)", r.status === 201 && r.json?.ok, JSON.stringify(r.json).slice(0, 120));
  rubricId = r.json?.data?.question?.id;
}

// 3. QuestionReviewForm payload — approve both
for (const qid of [mcqId, rubricId].filter(Boolean)) {
  const r = await admin.call("PATCH", "/api/admin/exams/questions", {
    questionId: qid,
    reviewStatus: "APPROVED",
    noteUr: "آزمونی منظوری",
  });
  check(`review approve ${qid.slice(-6)}`, r.status === 200 && r.json?.ok);
}

// 4. ExamBuilderForm payload — create exam (marks per question, passing ≤ total)
examSlug = `admin-ui-e2e-${TS}`;
{
  const r = await admin.call("PUT", "/api/admin/exams", {
    scope: "SUBJECT",
    titleUr: `آزمونی امتحان — ${TS}`,
    slug: examSlug,
    timeLimitMinutes: 20,
    totalMarks: 10,
    passingScore: 5,
    maxAttempts: 2,
    shuffleQuestions: true,
    shuffleOptions: true,
    questionIds: [mcqId, rubricId],
    marks: { [mcqId]: 6, [rubricId]: 4 },
  });
  check("exam create (form payload)", r.status === 201 && r.json?.ok, JSON.stringify(r.json).slice(0, 120));
  examId = r.json?.data?.exam?.id;
}
{
  // passing > total must be rejected (the form blocks this client-side too)
  const r = await admin.call("PUT", "/api/admin/exams", {
    scope: "SUBJECT",
    titleUr: `آزمونی امتحان — ${TS}`,
    timeLimitMinutes: 20,
    totalMarks: 10,
    passingScore: 11,
    questionIds: [mcqId],
  });
  check("passing > total rejected", r.status === 400 && r.json?.code === "PASSING_EXCEEDS_TOTAL", r.json?.code ?? "");
}

// 5. ExamStatusForm payload — DRAFT then back to ACTIVE
{
  let r = await admin.call("PATCH", `/api/admin/exams?id=${examId}`, { status: "DRAFT" });
  check("exam status → DRAFT", r.status === 200 && r.json?.data?.exam?.status === "DRAFT");
  r = await admin.call("PATCH", `/api/admin/exams?id=${examId}`, { status: "ACTIVE" });
  check("exam status → ACTIVE", r.status === 200 && r.json?.data?.exam?.status === "ACTIVE");
}

// 6. Student flow: register → attempt → submit (auto part + rubric part)
const student = client();
let rubricAnswerId;
{
  let r = await student.call("POST", "/api/auth/register", {
    email: STU_EMAIL,
    password: "E2E-Admin-Ui-2026",
    displayName: "آزمونی طالب علم",
  });
  check("student register", r.status === 201 && r.json?.ok, JSON.stringify(r.json).slice(0, 100));
  r = await student.call("POST", `/api/exams/${examSlug}`);
  check("attempt start", r.status === 201 && r.json?.ok, JSON.stringify(r.json).slice(0, 100));
  const attempt = r.json?.data?.attempt;
  const mcqQ = attempt?.answers?.find((a) => a.safeQuestion?.type === "MCQ");
  const rubricQ = attempt?.answers?.find((a) => a.safeQuestion?.type === "SHORT_ANSWER");
  r = await student.call("PUT", `/api/exams/${examSlug}`, {
    answers: [
      { questionId: mcqQ?.questionId, answer: { index: 1 } },
      { questionId: rubricQ?.questionId, answer: { text: "مصدر وہ اسم ہے جو فعل کے واقع ہونے کو بغیر زمانے کے ظاہر کرے۔" } },
    ],
  });
  check("attempt submit", r.status === 200 && r.json?.ok, JSON.stringify(r.json).slice(0, 100));
  r = await student.call("GET", `/api/exams/${examSlug}`);
  const last = r.json?.data?.lastResult;
  rubricAnswerId = last?.perQuestion?.find((p) => p.gradingMode === "RUBRIC")?.answerId;
  check("submit → SUBMITTED (auto part scored, rubric pending)", last?.status === "SUBMITTED" && Boolean(rubricAnswerId), last?.status ?? "");
  const autoQ = last?.perQuestion?.find((p) => p.gradingMode === "AUTO");
  check("auto answer scored 6", autoQ?.autoScore === 6, String(autoQ?.autoScore));
}

// 7. GradeAnswerForm payload — teacher scores the rubric answer (≤ max marks)
{
  const r = await admin.call("POST", "/api/admin/grading", {
    answerId: rubricAnswerId,
    teacherScore: 4,
    teacherFeedbackUr: "بہترین جواب۔",
  });
  check("grade rubric answer", r.status === 200 && r.json?.ok, JSON.stringify(r.json).slice(0, 120));
  check("attempt finalised GRADED + passed", r.json?.data?.attempt?.status === "GRADED" && r.json?.data?.attempt?.passed === true,
    JSON.stringify(r.json?.data?.attempt ?? {}).slice(0, 120));
}
{
  const over = await admin.call("POST", "/api/admin/grading", {
    answerId: rubricAnswerId,
    teacherScore: 99,
  });
  check("score > marks rejected", over.status >= 400, over.json?.code ?? "");
}

// 8. CertificateForms payload — issue + revoke
let certId;
{
  // invalid payload must be rejected (proves the API validates the form shape)
  const r = await admin.call("POST", "/api/admin/certificates", {
    scopeType: "PROGRAM",
    titleUr: `آزمونی سرٹیفکیٹ — ${TS}`,
    titleEn: `E2E certificate ${TS}`,
  });
  check("certificate issue requires userId", r.status === 400, r.json?.code ?? "");

  // resolve the student's id by logging in as the student
  const me = client();
  const r2 = await me.call("POST", "/api/auth/login", { email: STU_EMAIL, password: "E2E-Admin-Ui-2026" });
  check("student login for id", r2.status === 200);
  const studentUserId = r2.json?.data?.user?.id;

  const subjectRes = await admin.call("GET", "/api/admin/subjects");
  const subjects = subjectRes.json?.data?.subjects ?? subjectRes.json?.data;
  const subjectId = Array.isArray(subjects) ? subjects[0]?.id : undefined;

  const r3 = await admin.call("POST", "/api/admin/certificates", {
    userId: studentUserId,
    scopeType: "SUBJECT",
    ...(subjectId ? { subjectId } : {}),
    titleUr: `آزمونی سرٹیفکیٹ — ${TS}`,
    titleEn: `E2E certificate ${TS}`,
  });
  check("certificate issue (form payload)", r3.status === 201 && r3.json?.ok, JSON.stringify(r3.json).slice(0, 120));
  certId = r3.json?.data?.certificate?.id;
  if (certId) {
    const r4 = await admin.call("PATCH", "/api/admin/certificates", { certificateId: certId });
    check("certificate revoke (form payload)", r4.status === 200 && r4.json?.ok);
  }
}

// ---- cleanup (mirror of the smoke-test hygiene) ----
// The cleanup runs INSIDE the repo (module resolution for @prisma/*), as a
// temporary dot-file that is removed afterwards.
const { execSync } = await import("node:child_process");
const { writeFileSync, unlinkSync } = await import("node:fs");
const REPO = "/home/z/my-project/Dars-e-Nizami-Online-Academy";
const cleanupFile = `${REPO}/.e2e-cleanup.mts`;
writeFileSync(
  cleanupFile,
  `import { PrismaClient } from "./src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const p = new PrismaClient({ adapter: new PrismaPg({ connectionString: "postgresql://z@127.0.0.1:5433/darsacademy" }) });
const qs = await p.question.findMany({ where: { learningObjectiveUr: "admin-ui-e2e" }, select: { id: true } });
const qids = qs.map((q) => q.id);
if (qids.length) {
  await p.certificate.deleteMany({ where: { titleEn: { contains: "E2E certificate" } } });
  const exams = await p.examination.findMany({ where: { slug: { contains: "admin-ui-e2e-" } } });
  for (const exam of exams) {
    const att = await p.studentAttempt.findMany({ where: { examinationId: exam.id }, select: { id: true } });
    for (const a of att) {
      await p.examinationResult.deleteMany({ where: { attemptId: a.id } });
      await p.studentAnswer.deleteMany({ where: { attemptId: a.id } });
    }
    await p.studentAttempt.deleteMany({ where: { examinationId: exam.id } });
    await p.examination.delete({ where: { id: exam.id } });
  }
  await p.studentAnswer.deleteMany({ where: { questionId: { in: qids } } });
  await p.answerKey.deleteMany({ where: { questionId: { in: qids } } });
  await p.questionOption.deleteMany({ where: { questionId: { in: qids } } });
  await p.question.deleteMany({ where: { id: { in: qids } } });
}
await p.user.deleteMany({ where: { email: { contains: "e2e-admin-ui-" } } });
console.log("cleanup done", { questionsRemoved: qids.length });
await p.$disconnect();
`,
);
try {
  const out = execSync("node_modules/.bin/tsx .e2e-cleanup.mts", { cwd: REPO, encoding: "utf8" });
  console.log(out.trim());
} catch (e) {
  console.error("cleanup failed:", (e.stderr?.toString() ?? e.message).slice(0, 400));
  process.exitCode = 1;
} finally {
  try {
    unlinkSync(cleanupFile);
  } catch {
    /* already gone */
  }
}

console.log("\n=== RESULTS ===");
for (const [status, name, extra] of results) console.log(`${status}  ${name}${extra ? ` — ${extra}` : ""}`);
console.log(`${results.filter((r) => r[0] === "PASS").length}/${results.length} passed`);
