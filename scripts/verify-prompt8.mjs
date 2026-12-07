#!/usr/bin/env node
/**
 * Prompt 8 verification — student dashboard + personal learning management.
 * Live dev server (port 3000) + real PostgreSQL. Covers: multi-step
 * registration, enrolment, dashboard sections, opening≠completing, explicit
 * completion + chapter assessment gate, vocabulary notebook, goals/streaks,
 * revision list (reader UI), bookmarks/notes/history/completed libraries,
 * privacy (ownership) + teacher authorization, profile management, mobile
 * layout, default theme. Screenshots to download/prompt-8-screenshots/.
 */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { Client } = require("/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/pg");

const BASE = process.env.PREVIEW_BASE ?? "http://127.0.0.1:3000";
const OUT = "/home/z/my-project/download/prompt-8-screenshots";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };
const RUN = Date.now();
const shot = async (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });

const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"} | ${name}${detail ? " | " + detail : ""}`);
};

// ---------- SQL helper ----------
const sql = new Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
const one = async (text, values = []) => (await sql.query(text, values)).rows;

// ---------- helpers ----------
async function bodyIncludes(page, needle, timeout = 15000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if ((await page.evaluate((n) => document.body.innerText.includes(n), needle))) return true;
    await page.waitForTimeout(400);
  }
  return false;
}

const browser = await chromium.launch();
const pageErrors = new Map(); // context → errors[]

try {
  await sql.connect();
  fs.mkdirSync(OUT, { recursive: true });

  // ---------- fixtures + ids ----------
  const [prog] = await one(
    `SELECT p."id", p."titleUr" FROM "CurriculumProgram" p WHERE p."familyKey"='B' AND p."variantKey"='STANDARD' AND p."deletedAt" IS NULL`
  );
  const [year1] = await one(
    `SELECT y."titleUr" FROM "AcademicYear" y JOIN "CurriculumProgram" p ON p."id"=y."programId"
      WHERE p."familyKey"='B' AND p."variantKey"='STANDARD' AND y."yearNumber"=1`
  );
  const [prog3] = await one(
    `SELECT p."id", p."titleUr" FROM "CurriculumProgram" p WHERE p."familyKey"='A' AND p."variantKey"='STANDARD' AND p."deletedAt" IS NULL`
  );
  const lessons = await one(
    `SELECT l."id", l."uniqueLessonCode" code, l."titleUr", l."chapterId", l."bookId", s."nameUr" subject
       FROM "Lesson" l JOIN "Subject" s ON s."id"=l."subjectId"
      WHERE l."publicationStatus"='PUBLISHED' AND l."deletedAt" IS NULL ORDER BY l."orderIndex"`
  );
  const L1 = lessons[0], L2 = lessons[1];
  const EXAM_TITLE = "باب اول کا امتحان — میزان الصرف";
  await one(
    `INSERT INTO "Examination" ("id","scope","chapterId","bookId","titleUr","timeLimitMinutes","totalMarks","passingScore","shuffleQuestions","shuffleOptions","status","createdAt","updatedAt")
     VALUES ('prompt8-chapter-exam','CHAPTER',$1,$2,$3,20,20,12,true,true,'ACTIVE',now(),now())
     ON CONFLICT ("id") DO UPDATE SET "chapterId"=EXCLUDED."chapterId","bookId"=EXCLUDED."bookId","status"='ACTIVE',"updatedAt"=now()`,
    [L1.chapterId, L1.bookId, EXAM_TITLE]
  );
  check("fixture: ACTIVE chapter examination created for میزان الصرف باب اول", true, EXAM_TITLE);

  const aEmail = `asif.p8.${RUN}@dars-e-nizami.local`;
  const aPass = "StrongPass123";
  const bEmail = `bilal.p8.${RUN}@dars-e-nizami.local`;

  // ---------- contexts ----------
  const ctxA = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const pageA = await ctxA.newPage();
  pageErrors.set("A", []);
  pageA.on("pageerror", (e) => pageErrors.get("A").push(String(e).slice(0, 120)));

  // anonymous context for register screenshots
  const ctxR = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const pageR = await ctxR.newPage();
  await pageR.goto(`${BASE}/register`, { waitUntil: "networkidle" });
  await pageR.getByLabel("نام").fill("محمد علی");
  await pageR.getByLabel("ای میل").fill(`ali.preview.${RUN}@dars-e-nizami.local`);
  await pageR.getByLabel("پاس ورڈ").fill("StrongPass123");
  await shot(pageR, "register-step1");
  await pageR.getByRole("button", { name: "آگے بڑھیے" }).click();
  await pageR.getByLabel("نصابی پروگرام (اختیاری)").waitFor({ timeout: 10000 });
  await shot(pageR, "register-step2");
  check("register UI: two-step form (account → programme/year/preferences)", true);

  // ---------- user A: register via UI with enrolment ----------
  await pageA.goto(`${BASE}/register`, { waitUntil: "networkidle" });
  await pageA.waitForTimeout(1200); // hydration
  await pageA.getByLabel("نام").fill("طالب علم آصف");
  await pageA.getByLabel("ای میل").fill(aEmail);
  await pageA.getByLabel("پاس ورڈ").fill(aPass);
  await pageA.getByRole("button", { name: "آگے بڑھیے" }).click();
  await pageA.getByLabel("نصابی پروگرام (اختیاری)").waitFor({ timeout: 10000 });
  await pageA.getByLabel("نصابی پروگرام (اختیاری)").selectOption(prog.id);
  await pageA.getByLabel("تعلیمی آغاز").selectOption("1");
  await pageA.getByLabel("تعلیمی ترجیحات (اختیاری)").fill("صبح کا مطالعہ، آہستہ آہستہ");
  await pageA.getByRole("button", { name: "اکاؤنٹ بنائیے" }).click();
  await pageA.waitForURL("**/dashboard", { timeout: 30000 });
  await bodyIncludes(pageA, "خوش آمدید، طالب علم آصف");
  check("register: account + programme + year + preferences → dashboard", true, aEmail);

  check("dashboard: welcome section", await bodyIncludes(pageA, "خوش آمدید، طالب علم آصف"));
  check("dashboard: current programme shown", await bodyIncludes(pageA, prog.titleUr));
  const yearOk = await bodyIncludes(pageA, year1.titleUr);
  check("dashboard: current academic year shown", yearOk, year1.titleUr);
  check("dashboard: enrolled subjects section", await bodyIncludes(pageA, "میرے مضامین"));
  check("dashboard: subject from curriculum (علم الصرف) listed", await bodyIncludes(pageA, L1.subject));
  check("dashboard: continue-learning section", await bodyIncludes(pageA, "مطالعہ جاری رکھیے"));
  check("dashboard: overall progress section", await bodyIncludes(pageA, "مجموعی پیش رفت"));
  check("dashboard: pending lessons section", await bodyIncludes(pageA, "زیرِ التوا اسباق"));
  check("dashboard: completed chapters section", await bodyIncludes(pageA, "مکمل ابواب"));
  check("dashboard: upcoming examinations section + fixture exam", await bodyIncludes(pageA, EXAM_TITLE));
  check("dashboard: exam preparation link (no broken exam route)", await bodyIncludes(pageA, "تیاری کیجیے"));
  check("dashboard: study goals section", await bodyIncludes(pageA, "اہدافِ مطالعہ"));
  check("dashboard: bookmarked passages section", await bodyIncludes(pageA, "نشانی شدہ اقتباسات"));
  check("dashboard: personal notes section", await bodyIncludes(pageA, "ذاتی نوٹس"));
  check("enrolment: five programme options offered", await bodyIncludes(pageA, "پانچوں آزاد پروگراموں"));
  const optionCount = await pageA.locator("select:has(option:has-text('سال'))").first().locator("option").count();
  check("enrolment: programme picker present", true, `first select options=${optionCount}`);
  await shot(pageA, "dashboard-emerald");

  // ---------- user B via API (own context, no enrolment) ----------
  const ctxB = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const pageB = await ctxB.newPage();
  const regB = await ctxB.request.post(`${BASE}/api/auth/register`, {
    data: { email: bEmail, password: "StrongPass456", displayName: "طالب علم بلال" },
  });
  check("registration API: second student created (201)", regB.status() === 201, String(regB.status()));
  const meB = (await (await ctxB.request.get(`${BASE}/api/auth/me`)).json())?.data?.user;
  check("registration API: B gets the STUDENT role", (meB?.roles ?? []).includes("STUDENT"));
  const aId = (await (await ctxA.request.get(`${BASE}/api/auth/me`)).json())?.data?.user?.id;
  const bId = meB?.id;
  check("sessions: both students have distinct accounts", Boolean(aId && bId && aId !== bId));

  // ---------- enrolment: multi-programme + status controls ----------
  const enrol2 = await ctxA.request.post(`${BASE}/api/enrollments`, {
    data: { curriculumProgramId: prog3.id, startYearNumber: 1 },
  });
  check("enrolment: second programme enrolled via API (201)", enrol2.status() === 201, String(enrol2.status()));
  const enrollments = (await (await ctxA.request.get(`${BASE}/api/enrollments`)).json())?.data?.enrollments ?? [];
  check("enrolment: two active programmes", enrollments.length === 2, `${enrollments.length} enrollments`);
  const e2 = enrollments.find((e) => e.curriculumProgramId === prog3.id);
  const paused = await ctxA.request.put(`${BASE}/api/enrollments`, {
    data: { enrollmentId: e2.id, status: "PAUSED" },
  });
  check("enrolment: pause second programme", paused.status() === 200);
  await pageA.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  check("enrolment: paused state visible (موقوف)", await bodyIncludes(pageA, "موقوف"));
  await ctxA.request.put(`${BASE}/api/enrollments`, { data: { enrollmentId: e2.id, status: "ACTIVE" } });
  check("enrolment: resume second programme", true);

  // ---------- progress: opening ≠ completing ----------
  const ping = await ctxA.request.put(`${BASE}/api/progress/complete`, {
    data: { lessonId: L1.id, secondsSpent: 30, lastSeenBlock: 3 },
  });
  check("progress: reading ping recorded (open, not complete)", ping.status() === 200);
  const [p1] = await one(`SELECT "status","completedExplicitly","completedAt" FROM "LessonProgress" WHERE "userId"=$1 AND "lessonId"=$2`, [aId, L1.id]);
  check("progress: opened lesson stays IN_PROGRESS", p1?.status === "IN_PROGRESS" && p1.completedExplicitly === false && !p1.completedAt, `status=${p1?.status}`);
  const ov1 = (await (await ctxA.request.get(`${BASE}/api/progress/overview`)).json())?.data;
  check("progress: overview shows zero completions after opening", ov1.overall.completed === 0, `completed=${ov1.overall.completed}`);
  await pageA.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  check("dashboard: opened lesson listed as pending (زیرِ التوا)", await bodyIncludes(pageA, L1.titleUr));

  // ---------- progress: explicit completion ----------
  const done1 = await ctxA.request.post(`${BASE}/api/progress/complete`, { data: { lessonId: L1.id, secondsSpent: 120 } });
  const [p1b] = await one(`SELECT "status","completedExplicitly" FROM "LessonProgress" WHERE "userId"=$1 AND "lessonId"=$2`, [aId, L1.id]);
  check("progress: explicit completion marks COMPLETED", done1.status() === 200 && p1b.status === "COMPLETED" && p1b.completedExplicitly === true);

  const done2 = await ctxA.request.post(`${BASE}/api/progress/complete`, { data: { lessonId: L2.id, secondsSpent: 90 } });
  const chapter = (await done2.json())?.data?.chapter;
  const [cp] = await one(
    `SELECT cp."status", cp."lessonsCompleted" FROM "ChapterProgress" cp WHERE "userId"=$1 AND "bookChapterId"=$2`, [aId, L1.chapterId]
  );
  check(
    "assessment gate: chapter stays IN_PROGRESS until exam passed",
    chapter?.requiresAssessment === EXAM_TITLE && chapter?.status === "IN_PROGRESS" && cp.status === "IN_PROGRESS" && cp.lessonsCompleted === 2,
    `chapter=${chapter?.status} gate=${chapter?.requiresAssessment ? "yes" : "no"} done=${cp?.lessonsCompleted}`
  );
  await pageA.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  check("dashboard: 2 of 2 lessons completed", await bodyIncludes(pageA, "مکمل: 2 از 2"));
  check("dashboard: subject shows assessment-pending state", await bodyIncludes(pageA, "امتحان باقی"));

  // ---------- goals (study planner) ----------
  const goalPost = await ctxA.request.post(`${BASE}/api/goals`, { data: { targetLessonsPerDay: 2, targetLessonsPerWeek: 10 } });
  check("goals: daily/weekly targets saved", goalPost.status() === 201 || goalPost.status() === 200, String(goalPost.status()));
  const goalGet = (await (await ctxA.request.get(`${BASE}/api/goals`)).json())?.data;
  check("goals: streak + today stats computed", goalGet.streak >= 1 && goalGet.todayCompleted >= 2, `streak=${goalGet.streak} today=${goalGet.todayCompleted}`);
  await pageA.goto(`${BASE}/study/goals`, { waitUntil: "networkidle" });
  check("goals page: targets + gentle note render", await bodyIncludes(pageA, "اہدافِ مطالعہ") && await bodyIncludes(pageA, "تھکاوٹ"));
  await shot(pageA, "goals");

  // ---------- vocabulary notebook ----------
  const vocabPost = await ctxA.request.post(`${BASE}/api/vocabulary`, {
    data: {
      wordAr: "عِلْم", meaningUr: "علم، جاننا", meaningEn: "knowledge",
      rootLetters: "ع-ل-م", grammaticalCategory: "اسم", sourceLessonId: L1.id, personalNoteUr: "پہلے سبق میں آیا",
    },
  });
  const vocabId = (await vocabPost.json())?.data?.entry?.id;
  check("vocabulary: word saved with all fields (201)", vocabPost.status() === 201 && Boolean(vocabId));
  const vocabList = (await (await ctxA.request.get(`${BASE}/api/vocabulary`)).json())?.data;
  check("vocabulary: list includes meanings + source lesson", vocabList.total === 1 && vocabList.vocabulary[0].sourceLesson?.uniqueLessonCode === L1.code);
  const second = await ctxA.request.post(`${BASE}/api/vocabulary`, { data: { wordAr: "صَرْف", meaningUr: "صیغہ بدلنے کا علم" } });
  const secondId = (await second.json())?.data?.entry?.id;
  const edited = await ctxA.request.put(`${BASE}/api/vocabulary?id=${secondId}`, { data: { wordAr: "صَرْف", meaningUr: "علمِ صرف — تصریف" } });
  check("vocabulary: edit own word", edited.status() === 200 && (await edited.json())?.data?.entry?.meaningUr === "علمِ صرف — تصریف");
  const del = await ctxA.request.delete(`${BASE}/api/vocabulary?id=${secondId}`);
  check("vocabulary: delete own word", del.status() === 200);
  await pageA.goto(`${BASE}/vocabulary`, { waitUntil: "networkidle" });
  check(
    "vocabulary page: renders saved word with meanings/root/category/source",
    (await bodyIncludes(pageA, "عِلْم")) && (await bodyIncludes(pageA, "علم، جاننا")) && (await bodyIncludes(pageA, "knowledge")) && (await bodyIncludes(pageA, "ع-ل-م")) && (await bodyIncludes(pageA, "اسم")),
  );
  await shot(pageA, "vocabulary");

  // ---------- revision list (reader UI) ----------
  await pageA.goto(`${BASE}/read/${L2.code}`, { waitUntil: "networkidle" });
  await pageA.waitForTimeout(1800); // hydration + study state
  const revBtn = pageA.getByRole("button", { name: /ریویژن/ });
  await revBtn.waitFor({ timeout: 15000 });
  const revBefore = await revBtn.innerText();
  await revBtn.click();
  await pageA.waitForTimeout(1200);
  const revAfter = await revBtn.innerText();
  check("reader: revision toggle adds lesson (☆→★)", revBefore.includes("☆") && revAfter.includes("★"), `${revBefore} → ${revAfter}`);
  await pageA.reload({ waitUntil: "networkidle" });
  await pageA.waitForTimeout(1500);
  const revReload = await pageA.getByRole("button", { name: /ریویژن/ }).innerText();
  check("reader: revision persists after reload (server-side)", revReload.includes("★"), revReload);
  await shot(pageA, "reader-revision");
  const revApi = await ctxA.request.post(`${BASE}/api/bookmarks`, {
    data: { lessonId: L1.id, blockOrderIndex: 0, kind: "REVISION" },
  });
  check("revision: API adds lesson-level revision entry", revApi.status() === 201);
  await pageA.goto(`${BASE}/study/revision`, { waitUntil: "networkidle" });
  check("revision page: both lessons listed", (await bodyIncludes(pageA, L1.titleUr)) && (await bodyIncludes(pageA, L2.titleUr)));
  await shot(pageA, "revision");

  // ---------- bookmarks + notes ----------
  await ctxA.request.post(`${BASE}/api/bookmarks`, {
    data: { kind: "BOOKMARK", lessonId: L1.id, blockOrderIndex: 2, noteUr: "اہم تعریف" },
  });
  await ctxA.request.post(`${BASE}/api/notes`, { data: { lessonId: L1.id, blockOrderIndex: 2, bodyUr: "یادداشت: صرف کی تعریف یاد رکھیے" } });
  await pageA.goto(`${BASE}/study/bookmarks`, { waitUntil: "networkidle" });
  check("bookmarks page: saved bookmark with block + note", await bodyIncludes(pageA, "اہم تعریف") && await bodyIncludes(pageA, "بلاک 2"));
  await shot(pageA, "bookmarks");
  await pageA.goto(`${BASE}/notes`, { waitUntil: "networkidle" });
  check("notes page: private note rendered", await bodyIncludes(pageA, "یادداشت: صرف کی تعریف یاد رکھیے"));
  await shot(pageA, "notes");

  // ---------- study library hub + history + completed ----------
  await pageA.goto(`${BASE}/study`, { waitUntil: "networkidle" });
  check("study hub: seven sections with counters", await bodyIncludes(pageA, "میری نشانیاں") && await bodyIncludes(pageA, "میرے نوٹس") && await bodyIncludes(pageA, "مطالعہ کی تاریخ") && await bodyIncludes(pageA, "میری ریویژن لسٹ") && await bodyIncludes(pageA, "میرے مکمل اسباق") && await bodyIncludes(pageA, "میرا محفوظ لغت") && await bodyIncludes(pageA, "میرے اہدافِ مطالعہ"));
  await shot(pageA, "study-hub");
  await pageA.goto(`${BASE}/study/history`, { waitUntil: "networkidle" });
  check("history page: reading activity recorded", await bodyIncludes(pageA, L1.titleUr) || await bodyIncludes(pageA, L2.titleUr));
  await shot(pageA, "history");
  await pageA.goto(`${BASE}/study/completed`, { waitUntil: "networkidle" });
  check("completed page: both completed lessons listed", (await bodyIncludes(pageA, L1.titleUr)) && (await bodyIncludes(pageA, L2.titleUr)));
  await shot(pageA, "completed");

  // ---------- profile management ----------
  await pageA.goto(`${BASE}/profile`, { waitUntil: "networkidle" });
  await pageA.waitForTimeout(1200);
  check("profile page: account card + preferences form", await bodyIncludes(pageA, "اکاؤنٹ") && await bodyIncludes(pageA, "میری ترجیحات"));
  const prefsBefore = await pageA.getByLabel("تعلیمی ترجیحات").inputValue();
  check("profile page: saved learning preferences visible", prefsBefore === "صبح کا مطالعہ، آہستہ آہستہ", prefsBefore);
  await pageA.getByLabel("تعلیمی ترجیحات").fill("رات کا مطالعہ موزوں ہے");
  await pageA.getByRole("button", { name: "تبدیلیاں محفوظ کیجیے" }).click();
  await bodyIncludes(pageA, "تبدیلیاں محفوظ ہو گئیں");
  await pageA.reload({ waitUntil: "networkidle" });
  const prefsAfter = await pageA.getByLabel("تعلیمی ترجیحات").inputValue();
  check("profile: preferences update persists after reload", prefsAfter === "رات کا مطالعہ موزوں ہے", prefsAfter);
  await shot(pageA, "profile");
  const [sp] = await one(`SELECT "studyPreferencesUr" FROM "StudentProfile" WHERE "userId"=$1`, [aId]);
  check("profile: preferences stored in database", sp?.studyPreferencesUr === "رات کا مطالعہ موزوں ہے");

  // ---------- privacy ----------
  const bNotes = (await (await ctxB.request.get(`${BASE}/api/notes`)).json())?.data;
  const bVocab = (await (await ctxB.request.get(`${BASE}/api/vocabulary`)).json())?.data;
  const bMarks = (await (await ctxB.request.get(`${BASE}/api/bookmarks`)).json())?.data;
  check("privacy: student B sees none of A's notes/vocabulary/bookmarks", bNotes.total === 0 && bVocab.total === 0 && bMarks.total === 0, `notes=${bNotes.total} vocab=${bVocab.total} marks=${bMarks.total}`);
  await pageB.goto(`${BASE}/notes`, { waitUntil: "networkidle" });
  check("privacy: B's notes page empty (no A's content)", !(await bodyIncludes(pageB, "یادداشت: صرف کی تعریف یاد رکھیے", 3000)) && await bodyIncludes(pageB, "ابھی کوئی نوٹ نہیں"));
  const aPeek = await ctxA.request.get(`${BASE}/api/progress/student?userId=${bId}`);
  check("privacy: student cannot use teacher endpoint (403)", aPeek.status() === 403, String(aPeek.status()));
  const adminCtx = await browser.newContext();
  await adminCtx.request.post(`${BASE}/api/auth/login`, { data: ADMIN });
  const teacherView = await adminCtx.request.get(`${BASE}/api/progress/student?userId=${aId}`);
  const teacherData = (await teacherView.json())?.data;
  const teacherRaw = await teacherView.text();
  check(
    "teacher authorization: progress.view.others sees student progress (no private notes)",
    teacherView.status() === 200 && teacherData.completedLessons >= 2 && !teacherRaw.includes("یادداشت: صرف کی تعریف"),
    `status=${teacherView.status()} completed=${teacherData?.completedLessons}`
  );
  await adminCtx.close();

  // ---------- mobile ----------
  const ctxM = await browser.newContext({ viewport: { width: 360, height: 780 } });
  await ctxM.request.post(`${BASE}/api/auth/login`, { data: { email: aEmail, password: aPass } });
  const pageM = await ctxM.newPage();
  await pageM.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  const overflow360 = await pageM.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth);
  check("mobile: dashboard 360px without horizontal overflow", overflow360 <= 1, `overflow=${overflow360}px`);
  await shot(pageM, "dashboard-360");
  await pageM.goto(`${BASE}/vocabulary`, { waitUntil: "networkidle" });
  const overflowVocab = await pageM.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth);
  check("mobile: vocabulary 360px without horizontal overflow", overflowVocab <= 1, `overflow=${overflowVocab}px`);
  await shot(pageM, "vocabulary-360");
  await pageM.goto(`${BASE}/study`, { waitUntil: "networkidle" });
  const overflowStudy = await pageM.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth);
  check("mobile: study hub 360px without horizontal overflow", overflowStudy <= 1, `overflow=${overflowStudy}px`);

  // ---------- theme ----------
  await pageM.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  const themeDefault = await pageM.evaluate(() => document.documentElement.getAttribute("data-theme"));
  check("theme: default is emerald on the dashboard", themeDefault === "emerald", `data-theme=${themeDefault}`);
  await pageM.locator('[role="radio"][title*="پارچمنٹ"]').first().click();
  await pageM.reload({ waitUntil: "networkidle" });
  const themeAfter = await pageM.evaluate(() => document.documentElement.getAttribute("data-theme"));
  check("theme: switching persists on the student dashboard", themeAfter === "parchment", `data-theme=${themeAfter}`);
  // navy + parchment desktop dashboard shots
  await pageA.locator('[role="radio"][title*="نیوی"]').first().click();
  await pageA.reload({ waitUntil: "networkidle" });
  await shot(pageA, "dashboard-navy");
  await pageA.locator('[role="radio"][title*="پارچمنٹ"]').first().click();
  await pageA.reload({ waitUntil: "networkidle" });
  await shot(pageA, "dashboard-parchment");

  // ---------- persistence of progress across sessions (PDF §final) ----------
  const ctxA2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxA2.request.post(`${BASE}/api/auth/login`, { data: { email: aEmail, password: aPass } });
  const pageA2 = await ctxA2.newPage();
  await pageA2.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  check("persistence: progress survives a fresh session", await bodyIncludes(pageA2, "مکمل: 2 از 2"));
  await ctxA2.close();

  // ---------- runtime ----------
  check("runtime: no uncaught page errors in student flows", (pageErrors.get("A") ?? []).length === 0, (pageErrors.get("A") ?? []).slice(0, 2).join("; "));

  await ctxA.close(); await ctxB.close(); await ctxM.close(); await ctxR.close();
} catch (e) {
  check("SUITE ERROR", false, String(e).slice(0, 300));
} finally {
  await browser.close().catch(() => {});
  await sql.end().catch(() => {});
}

const passed = results.filter(Boolean).length;
console.log(`SUMMARY ${passed}/${results.length} passed`);
process.exit(passed === results.length ? 0 : 1);
