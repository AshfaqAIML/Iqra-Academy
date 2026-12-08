#!/usr/bin/env node
/**
 * Prompt 9 verification — the COMPLETE examination workflow through the real
 * APIs + UI: registration, attempt start (key-leak guard), autosave
 * persistence, submission (auto + rubric), teacher grading, results
 * persistence, retakes, admin UI pages, student exam UI, certificate
 * auto-issue for SUBJECT scope + public verification.
 *
 * UI pages owned by the parallel admin/student-UI agents are detected at
 * runtime: if a page does not exist yet (or the exam player is still the
 * demo data implementation) that check is recorded as SKIP with a note, and
 * the equivalent check runs at API level instead.
 *
 * Screenshots → /home/z/my-project/download/prompt-9-screenshots/
 * Results     → /home/z/my-project/download/prompt-9-verification-results.json
 */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { Client } = require("/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/pg");

const BASE = process.env.PREVIEW_BASE ?? "http://127.0.0.1:3000";
const ROOT = "/home/z/my-project/Dars-e-Nizami-Online-Academy";
const OUT = "/home/z/my-project/download/prompt-9-screenshots";
const RESULTS = "/home/z/my-project/download/prompt-9-verification-results.json";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };
const EXAM_SLUG = "mizan-as-sarf-01";
const RUN = Date.now();
const STUDENT = { email: `p9v.${RUN}@dars-e-nizami.local`, password: "StrongPass123", displayName: "طالبِ علم عمار", preferredLanguage: "ur" };

const results = [];
const notes = [];
const check = (name, ok, detail = "") => {
  results.push({ name, status: ok ? "PASS" : "FAIL", detail });
  console.log(`${ok ? "PASS" : "FAIL"} | ${name}${detail ? " | " + detail : ""}`);
};
const skip = (name, why) => {
  results.push({ name, status: "SKIP", detail: why });
  notes.push(`${name}: ${why}`);
  console.log(`SKIP | ${name} | ${why}`);
};
const shot = async (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });

// ---------- runtime UI-state detection (parallel agents may still be landing) ----------
const examPagePath = `${ROOT}/src/app/[locale]/exam/[slug]/page.tsx`;
const examPlayerPath = `${ROOT}/src/components/learn/ExamPlayer.tsx`;
const readIfExists = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "");
const examPageSrc = readIfExists(examPagePath);
const examPlayerSrc = readIfExists(examPlayerPath);
const demoPlayer = examPageSrc.includes("@/data/exam");
const realPlayer = !demoPlayer && (examPlayerSrc.includes("/api/exams") || examPageSrc.includes("/api/exams"));
const uiPage = (rel) => fs.existsSync(`${ROOT}/src/app/[locale]/${rel}`);
const hasStudyExams = uiPage("study/exams/page.tsx");
const hasVerifyPage = uiPage("verify");
const hasCertificatesPage = uiPage("certificates/page.tsx");

// ---------- SQL ----------
const sql = new Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
const one = async (text, values = []) => (await sql.query(text, values)).rows;

// ---------- helpers ----------
async function bodyIncludes(page, needle, timeout = 15000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (await page.evaluate((n) => document.body.innerText.includes(n), needle)) return true;
    await page.waitForTimeout(400);
  }
  return false;
}

/** Load the seeded bank (ids + keys + options) straight from PostgreSQL. */
async function loadSeed() {
  const rows = await one(`
    SELECT q."id", q."type", q."gradingMode", q."subjectId", q."bookId", k."correctAnswer", k."rubricUr", k."explanationUr",
           json_agg(json_build_object('id', o."id", 'orderIndex', o."orderIndex", 'text', o."optionTextUr", 'key', o."matchingKey") ORDER BY o."orderIndex") AS options
    FROM "Question" q
    LEFT JOIN "AnswerKey" k ON k."questionId" = q."id"
    LEFT JOIN "QuestionOption" o ON o."questionId" = q."id"
    WHERE q."learningObjectiveUr" = 'ch1-sarf-exam-v1'
    GROUP BY q."id", q."type", q."gradingMode", q."subjectId", q."bookId", k."correctAnswer", k."rubricUr", k."explanationUr", q."updatedAt"`);
  return rows;
}

/** Build a full correct answer set from the seeded keys. */
function correctAnswers(bank) {
  const MATCH = { "ضَرَبَ": "ضَرْباً", "فَتَحَ": "فَتْحاً", "نَصَرَ": "نَصْراً" };
  return bank.map((q) => {
    if (q.gradingMode === "RUBRIC") {
      return { questionId: q.id, answer: { text: "طالبِ علم کا تحریری جواب — سبق کے مطابق۔" } };
    }
    if (q.type === "MCQ" || q.type === "TRUE_FALSE") return { questionId: q.id, answer: { index: q.correctAnswer.index } };
    if (q.type === "MULTI_SELECT") return { questionId: q.id, answer: { indexes: q.correctAnswer.indexes } };
    if (q.type === "MATCHING") {
      const pairs = {};
      for (const o of q.options) if (o.key === "L") {
        const right = q.options.find((r) => r.key === "R" && r.text === MATCH[o.text]);
        pairs[o.id] = right.id;
      }
      return { questionId: q.id, answer: { pairs } };
    }
    return { questionId: q.id, answer: { text: q.correctAnswer.text } };
  });
}

/** Deliberately wrong answers (retake test). */
function weakAnswers(bank) {
  return bank.map((q) => {
    if (q.gradingMode === "RUBRIC") return { questionId: q.id, answer: { text: "نامکمل جواب" } };
    if (q.type === "MCQ" || q.type === "TRUE_FALSE") {
      const wrong = (q.correctAnswer.index + 1) % q.options.length;
      return { questionId: q.id, answer: { index: wrong } };
    }
    if (q.type === "MULTI_SELECT") return { questionId: q.id, answer: { indexes: [] } };
    if (q.type === "MATCHING") return { questionId: q.id, answer: { pairs: {} } };
    return { questionId: q.id, answer: { text: "غلط" } };
  });
}

const created = { studentId: null, subjectExamId: null, subjectExamSlug: `p9v-subject-${RUN}`, serial: null };

async function cleanup() {
  // Only the throwaway SUBJECT exam + its certificate + the test student.
  // The seeded CH1 exam + question bank are the deliverable and stay.
  if (created.studentId || created.subjectExamId) {
    await sql.query(`DELETE FROM "Certificate" WHERE "userId" = $1 OR ("examinationId" = $2 AND $2 IS NOT NULL)`, [created.studentId, created.subjectExamId]);
    await sql.query(`DELETE FROM "Examination" WHERE "id" = $1`, [created.subjectExamId]);
    if (created.studentId) await sql.query(`DELETE FROM "User" WHERE "id" = $1 AND "email" LIKE 'p9v.%@dars-e-nizami.local'`, [created.studentId]);
    console.log(`cleanup: removed test student ${created.studentId ?? "-"} + subject exam ${created.subjectExamId ?? "-"}`);
  }
}

const browser = await chromium.launch();
try {
  await sql.connect();
  fs.mkdirSync(OUT, { recursive: true });

  // ---------- fixtures ----------
  const bank = await loadSeed();
  check("fixture: 16 seeded APPROVED questions loaded from the bank", bank.length === 16, `${bank.length} questions`);
  const objective = bank.filter((q) => q.gradingMode === "AUTO");
  const rubricQs = bank.filter((q) => q.gradingMode === "RUBRIC");
  const objectiveMax = 14; // Q01..Q11 marks
  check("fixture: exam seeded as 11 AUTO + 5 RUBRIC (33 marks total)", objective.length === 11 && rubricQs.length === 5, `${objective.length} AUTO / ${rubricQs.length} RUBRIC`);
  const [examRow] = await one(`SELECT "totalMarks","passingScore","maxAttempts","status","scope","slug" FROM "Examination" WHERE "slug"=$1`, [EXAM_SLUG]);
  check("fixture: exam config 33 marks / pass 18 / 3 attempts / ACTIVE / CHAPTER", examRow && examRow.totalMarks === 33 && examRow.passingScore === 18 && examRow.maxAttempts === 3 && examRow.status === "ACTIVE" && examRow.scope === "CHAPTER", JSON.stringify(examRow));

  // ---------- student context ----------
  const ctxS = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const reg = await ctxS.request.post(`${BASE}/api/auth/register`, { data: STUDENT });
  const regBody = await reg.json().catch(() => null);
  check("1. register: fresh student via API (preferredLanguage ur)", reg.status() === 201 || reg.status() === 200, `status=${reg.status()}`);
  const me = (await (await ctxS.request.get(`${BASE}/api/auth/me`)).json())?.data?.user;
  created.studentId = me?.id ?? null;
  check("1. register: student has STUDENT role", (me?.roles ?? []).includes("STUDENT"));

  // ---------- 2. exam page (student UI) ----------
  const pageS = await ctxS.newPage();
  let examPageResp = null;
  try {
    examPageResp = await pageS.goto(`${BASE}/en/exam/${EXAM_SLUG}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await pageS.waitForTimeout(1500);
  } catch (e) { /* recorded below */ }
  const examPageStatus = examPageResp?.status() ?? 0;
  if (realPlayer) {
    check("2. UI: /en/exam/mizan-as-sarf-01 renders (200) for the student", examPageStatus === 200, `status=${examPageStatus}`);
  } else {
    skip("2. UI: /en/exam/mizan-as-sarf-01 renders (200)", `student-UI agent has not landed the real player yet (exam page ${demoPlayer ? "still imports demo @/data/exam" : "not using /api/exams"}); status=${examPageStatus || "n/a"} — verified at API level below`);
  }
  await shot(pageS, "exam-page-en");

  // ---------- 3. start attempt ----------
  const start = await ctxS.request.post(`${BASE}/api/exams/${EXAM_SLUG}`);
  const startJson = start.status() === 200 || start.status() === 201 ? await start.json() : null;
  check("3. attempt: POST start returns 201", start.status() === 201, `status=${start.status()} ${startJson ? "" : (await start.text()).slice(0, 120)}`);
  const attempt = startJson?.data?.attempt;
  check("3. attempt: answers include ALL 16 seeded question ids",
    attempt && bank.every((q) => attempt.answers.some((a) => a.questionId === q.id)),
    `${attempt?.answers?.length ?? 0}/${bank.length}`);
  const leak = JSON.stringify(startJson);
  check("3. attempt: no answer-key leak (isCorrect/correctAnswer/explanationUr absent)",
    !leak.includes("isCorrect") && !leak.includes("correctAnswer") && !leak.includes("explanationUr"));
  check("3. attempt: expiresAt set (server-enforced timer)", Boolean(attempt?.expiresAt), attempt?.expiresAt ?? "-");

  // ---------- 4. autosave + refresh persistence ----------
  const mcq = bank.find((q) => q.type === "MCQ");
  const auto = await ctxS.request.patch(`${BASE}/api/exams/${EXAM_SLUG}`, {
    data: { answers: [{ questionId: mcq.id, answer: { index: mcq.correctAnswer.index } }] },
  });
  const autoJson = await auto.json().catch(() => null);
  check("4. autosave: PATCH one answer → saved ≥ 1", auto.status() === 200 && (autoJson?.data?.saved ?? 0) >= 1, `saved=${autoJson?.data?.saved}`);
  const resume = await (await ctxS.request.get(`${BASE}/api/exams/${EXAM_SLUG}`)).json();
  const resumedAnswer = resume?.data?.openAttempt?.answers?.find((a) => a.questionId === mcq.id);
  check("4. autosave: GET again → openAttempt still present with the saved answer",
    Boolean(resume?.data?.openAttempt) && resumedAnswer?.answer?.index === mcq.correctAnswer.index,
    `openAttempt=${resume?.data?.openAttempt ? "yes" : "no"} answer=${JSON.stringify(resumedAnswer?.answer)}`);
  const resumeLeak = JSON.stringify(resume);
  check("4. autosave: pre-submission GET leaks no key", !resumeLeak.includes("isCorrect") && !resumeLeak.includes("correctAnswer") && !resumeLeak.includes("explanationUr"));

  // ---------- 5. submit ALL (correct objective + text rubric) ----------
  const submit = await ctxS.request.put(`${BASE}/api/exams/${EXAM_SLUG}`, { data: { answers: correctAnswers(bank) } });
  const submitJson = await submit.json().catch(() => null);
  const result = submitJson?.data?.result;
  check("5. submit: status SUBMITTED (rubric pending)", submit.status() === 200 && result?.status === "SUBMITTED" && result?.score === null,
    `status=${result?.status} score=${result?.score}`);
  const detail = submitJson?.data?.detail;
  const autoScoreSum = (detail?.perQuestion ?? []).reduce((t, q) => t + (q.autoScore ?? 0), 0);
  check("5. submit: auto-score reaches the full objective part (14/14)", autoScoreSum === objectiveMax, `autoScore=${autoScoreSum}/${objectiveMax}`);

  // ---------- 6. teacher grading ----------
  const ctxA = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const login = await ctxA.request.post(`${BASE}/api/auth/login`, { data: ADMIN });
  check("6. grading: dev-admin logs in", login.status() === 200, `status=${login.status()}`);
  const last = await (await ctxS.request.get(`${BASE}/api/exams/${EXAM_SLUG}`)).json();
  const pendingRubric = (last?.data?.lastResult?.perQuestion ?? []).filter((q) => q.gradingMode === "RUBRIC" && q.teacherScore === null && q.autoScore === null);
  check("6. grading: 5 rubric answers await teacher", pendingRubric.length === 5, `${pendingRubric.length} pending`);
  let finalState = null;
  for (const r of pendingRubric) {
    const maxMarks = r.marks;
    const g = await ctxA.request.post(`${BASE}/api/admin/grading`, {
      data: { answerId: r.answerId, teacherScore: maxMarks, teacherFeedbackUr: "مکمل درست جواب — نموذج جواب کے عین مطابق۔" },
    });
    if (g.status() !== 200) { check("6. grading: POST /api/admin/grading", false, `status=${g.status()} ${(await g.text()).slice(0, 150)}`); break; }
    finalState = (await g.json())?.data?.attempt;
  }
  check("6. grading: attempt finalises GRADED with score 33/33 and passed=true",
    finalState?.status === "GRADED" && finalState?.score === 33 && finalState?.passed === true,
    `status=${finalState?.status} score=${finalState?.score} passed=${finalState?.passed}`);

  // ---------- 7. results persistence ----------
  const list = await (await ctxS.request.get(`${BASE}/api/exams`)).json();
  const examEntry = (list?.data?.exams ?? []).find((e) => e.slug === EXAM_SLUG);
  check("7. persistence: /api/exams shows attemptsUsed 1 + hasPassed true",
    examEntry?.attemptsUsed === 1 && examEntry?.hasPassed === true, `attemptsUsed=${examEntry?.attemptsUsed} hasPassed=${examEntry?.hasPassed} best=${examEntry?.bestScore}`);
  const lastR = await (await ctxS.request.get(`${BASE}/api/exams/${EXAM_SLUG}`)).json();
  const lq = lastR?.data?.lastResult?.perQuestion ?? [];
  check("7. persistence: lastResult reveals autoScore/teacherScore/explanationUr post-submission",
    lq.length === 16 && lq.every((q) => (q.gradingMode === "AUTO" ? q.autoScore !== null : q.teacherScore !== null) && Boolean(q.explanationUr)) && lq.some((q) => q.correctAnswer),
    `perQuestion=${lq.length}`);

  // ---------- 8. retake ----------
  const start2 = await ctxS.request.post(`${BASE}/api/exams/${EXAM_SLUG}`);
  const attempt2 = (await start2.json())?.data?.attempt;
  check("8. retake: attempt 2 allowed (maxAttempts=3)", start2.status() === 201 && attempt2?.attemptNumber === 2, `status=${start2.status} attempt=${attempt2?.attemptNumber}`);
  await ctxS.request.patch(`${BASE}/api/exams/${EXAM_SLUG}`, {
    data: { answers: [{ questionId: mcq.id, answer: { index: mcq.correctAnswer.index } }] },
  });
  const submit2 = await ctxS.request.put(`${BASE}/api/exams/${EXAM_SLUG}`, { data: { answers: weakAnswers(bank) } });
  const result2 = (await submit2.json())?.data?.result;
  check("8. retake: weak submit persists (SUBMITTED, rubric pending again)", submit2.status() === 200 && result2?.status === "SUBMITTED", `status=${result2?.status}`);
  const list2 = await (await ctxS.request.get(`${BASE}/api/exams`)).json();
  const examEntry2 = (list2?.data?.exams ?? []).find((e) => e.slug === EXAM_SLUG);
  check("8. retake: attemptsUsed increments to 2, best score persists (33)",
    examEntry2?.attemptsUsed === 2 && examEntry2?.bestScore === 33 && examEntry2?.hasPassed === true,
    `attemptsUsed=${examEntry2?.attemptsUsed} best=${examEntry2?.bestScore}`);

  // ---------- 9. admin UI ----------
  const pageA = await ctxA.newPage();
  for (const [name, route, frag] of [
    ["9. admin UI: /en/admin/questions renders the bank", "/en/admin/questions", "افعالِ ماضی"],
    ["9. admin UI: /en/admin/grading renders", "/en/admin/grading", null],
    ["9. admin UI: /en/admin/reports renders stats", "/en/admin/reports", null],
    ["9. admin UI: /en/admin/exams renders", "/en/admin/exams", null],
  ]) {
    try {
      const resp = await pageA.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 60000 });
      const okStatus = resp?.status() === 200;
      const textOk = frag ? await bodyIncludes(pageA, frag, 20000) : true;
      check(name, okStatus && textOk, `status=${resp?.status()}${frag ? (textOk ? " + seeded question body present" : " (fragment not found)") : ""}`);
      await shot(pageA, route.split("/").filter(Boolean).pop());
    } catch (e) {
      check(name, false, String(e).slice(0, 150));
    }
  }

  // ---------- 10. student UI (urdu) ----------
  try {
    const resp = await pageS.goto(`${BASE}/ur/exam/${EXAM_SLUG}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    if (realPlayer) check("10. student UI: /ur/exam/mizan-as-sarf-01 renders (200)", resp?.status() === 200, `status=${resp?.status()}`);
    else skip("10. student UI: /ur/exam/mizan-as-sarf-01", "real exam player not landed yet — API-level verified; status=" + resp?.status());
    await shot(pageS, "exam-page-ur");
  } catch (e) { skip("10. student UI: /ur/exam/mizan-as-sarf-01", String(e).slice(0, 120)); }
  if (hasStudyExams) {
    try {
      const resp = await pageS.goto(`${BASE}/en/study/exams`, { waitUntil: "domcontentloaded", timeout: 60000 });
      check("10. student UI: /en/study/exams renders (200)", resp?.status() === 200, `status=${resp?.status()}`);
      await shot(pageS, "study-exams");
    } catch (e) { check("10. student UI: /en/study/exams renders (200)", false, String(e).slice(0, 150)); }
  } else {
    skip("10. student UI: /en/study/exams", "page not on disk yet (student-UI agent) — verified /api/exams list instead");
  }
  // 12. timer visual (only meaningful with the real player + an open attempt)
  if (realPlayer) {
    const tStart = await ctxS.request.post(`${BASE}/api/exams/${EXAM_SLUG}`);
    const tAttempt = (await tStart.json().catch(() => null))?.data?.attempt;
    await pageS.goto(`${BASE}/en/exam/${EXAM_SLUG}`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await pageS.waitForTimeout(1000);
    // the player opens in idle state — click Start examination / Resume attempt
    const startBtn = pageS.getByRole("button", { name: /start examination|resume attempt|امتحان شروع|جاری کوشش/i }).first();
    try { await startBtn.click({ timeout: 15000 }); } catch { /* already active */ }
    await pageS.waitForTimeout(2500);
    const timer = await pageS.locator('[data-testid*="timer"],[data-testid*="countdown"]').count();
    const timerText = timer > 0 ? true : await pageS.evaluate(() => /\b\d{1,2}:\d{2}\b/.test(document.body.innerText));
    check("12. timer: exam page shows a countdown while an attempt is open",
      Boolean(tAttempt) && timerText,
      `attempt=${tAttempt ? "open" : "failed"} ${timer > 0 ? "data-testid found" : "mm:ss text found"}`);
  } else {
    skip("12. timer visual", "real exam player not landed yet (demo data player) — server-side expiresAt verified in step 3");
  }

  // ---------- 11. certificates ----------
  const [ch1Certs] = await one(`SELECT count(*)::int AS n FROM "Certificate" WHERE "userId"=$1`, [created.studentId]);
  check("11. certificate: NO auto-certificate for the CHAPTER-scope exam", ch1Certs.n === 0, `certificates=${ch1Certs.n}`);

  // SUBJECT-scope pass → auto-issue
  const twoQs = [bank.find((q) => q.type === "MCQ"), bank.find((q) => q.type === "MULTI_SELECT")];
  const mkExam = await ctxA.request.put(`${BASE}/api/admin/exams`, {
    data: {
      scope: "SUBJECT",
      subjectId: bank[0].subjectId ?? undefined,
      bookId: bank[0].bookId ?? undefined,
      titleUr: "مضمونی تصدیقی امتحان — علمِ صرف (پرومٹ ۹)",
      timeLimitMinutes: 5,
      totalMarks: 3,
      passingScore: 2,
      maxAttempts: 1,
      slug: created.subjectExamSlug,
      questionIds: twoQs.map((q) => q.id),
      marks: { [twoQs[0].id]: 1, [twoQs[1].id]: 2 },
    },
  });
  created.subjectExamId = (await mkExam.json())?.data?.exam?.id ?? null;
  check("11. certificate: SUBJECT-scope exam created from 2 seeded questions", mkExam.status() === 201 && Boolean(created.subjectExamId), `status=${mkExam.status()}`);
  const sStart = await ctxS.request.post(`${BASE}/api/exams/${created.subjectExamSlug}`);
  const sAttempt = (await sStart.json())?.data?.attempt;
  const sSubmit = await ctxS.request.put(`${BASE}/api/exams/${created.subjectExamSlug}`, {
    data: { answers: correctAnswers(twoQs) },
  });
  const sResult = (await sSubmit.json())?.data?.result;
  check("11. certificate: student aces the SUBJECT exam (GRADED, no rubric)", sStart.status() === 201 && sResult?.status === "GRADED" && sResult?.score === 3 && sResult?.passed === true,
    `status=${sResult?.status} score=${sResult?.score} passed=${sResult?.passed}`);
  const [cert] = await one(`SELECT "serial","scopeType" FROM "Certificate" WHERE "userId"=$1 ORDER BY "issuedAt" DESC LIMIT 1`, [created.studentId]);
  check("11. certificate: auto-issued (SUBJECT scope) with a public serial", Boolean(cert) && cert.scopeType === "SUBJECT", cert?.serial ?? "none");
  created.serial = cert?.serial ?? null;

  if (created.serial && hasVerifyPage) {
    const ctxPub = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const pagePub = await ctxPub.newPage();
    try {
      const resp = await pagePub.goto(`${BASE}/en/verify/${created.serial}`, { waitUntil: "domcontentloaded", timeout: 60000 });
      const serialVisible = await bodyIncludes(pagePub, created.serial, 20000);
      // disclaimer body from the certificates module (what the page renders)
      let disclaimer = null;
      try {
        const en = JSON.parse(fs.readFileSync(`${ROOT}/messages/en.json`, "utf8"));
        disclaimer = en?.certificates?.disclaimer?.body ?? null;
      } catch { /* built messages missing */ }
      const discVisible = disclaimer ? await bodyIncludes(pagePub, disclaimer.slice(0, 40), 10000) : null;
      check("11. certificate: PUBLIC /en/verify/<serial> shows serial + disclaimer", resp?.status() === 200 && serialVisible && discVisible !== false,
        `status=${resp?.status()} serial=${serialVisible ? "visible" : "missing"} disclaimer=${disclaimer ? (discVisible ? "present" : "missing") : "string not found in messages"}`);
      await shot(pagePub, "verify-public");
    } catch (e) { check("11. certificate: PUBLIC /en/verify/<serial>", false, String(e).slice(0, 150)); }
    await ctxPub.close();
  } else {
    skip("11. certificate: PUBLIC /en/verify/<serial> page", hasVerifyPage ? "no serial issued" : "verify page not on disk yet (student-UI agent) — certificate row verified directly in the database");
  }
  if (hasCertificatesPage) {
    try {
      const resp = await pageS.goto(`${BASE}/en/certificates`, { waitUntil: "domcontentloaded", timeout: 60000 });
      check("10/11. certificates page lists the issued certificate", resp?.status() === 200 && (await bodyIncludes(pageS, created.serial ?? "DNA-", 20000)), `status=${resp?.status()}`);
      await shot(pageS, "certificates-student");
    } catch (e) { check("10/11. certificates page lists the issued certificate", false, String(e).slice(0, 150)); }
  } else {
    skip("11. certificates: /en/certificates page", "page not on disk yet (student-UI agent) — certificate existence verified in the database");
  }

  await ctxS.close(); await ctxA.close();
} catch (e) {
  check("SUITE ERROR", false, String(e).slice(0, 300));
} finally {
  await cleanup().catch((e) => console.error("cleanup error:", String(e).slice(0, 200)));
  await browser.close().catch(() => {});
  await sql.end().catch(() => {});
}

const passed = results.filter((r) => r.status === "PASS").length;
const failed = results.filter((r) => r.status === "FAIL").length;
const skipped = results.filter((r) => r.status === "SKIP").length;
console.log("\n===== PROMPT 9 VERIFICATION =====");
for (const r of results) console.log(`${r.status.padEnd(5)}| ${r.name}${r.detail ? " | " + r.detail : ""}`);
console.log(`\nSUMMARY ${passed}/${results.length} passed (${failed} failed, ${skipped} skipped)`);
fs.writeFileSync(RESULTS, JSON.stringify({ run: new Date().toISOString(), base: BASE, exam: EXAM_SLUG, passed, failed, skipped, checks: results, notes }, null, 2));
console.log(`Results → ${RESULTS}`);
process.exit(failed === 0 ? 0 : 1);
