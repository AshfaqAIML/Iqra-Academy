/**
 * Focused repro: why does /read/<newly-published-code> 404 in the API suite?
 * Mirrors the suite: fresh test DB → migrate → seed → next start →
 * create+publish a lesson → fetch /read/<code>.
 */
import { execSync, spawn } from "node:child_process";
import { createWriteStream as cwStream } from "node:fs";
import pg from "/home/z/my-project/pgenv/node_modules/pg/lib/index.js";
const { Client } = pg.default ?? pg;

const APP = "/home/z/my-project/Dars-e-Nizami-Online-Academy";
const TEST_DB = "z_reader_repro";
const TEST_URL = `postgresql://z@127.0.0.1:5433/${TEST_DB}`;
const PORT = 3341;
const BASE = `http://127.0.0.1:${PORT}`;

execSync("/home/z/my-project/scripts/pg-ctl.sh start", { stdio: "pipe" });
{
  const c = new Client({ host: "127.0.0.1", port: 5433, user: "z", database: "postgres" });
  await c.connect();
  await c.query(`DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`);
  await c.query(`CREATE DATABASE ${TEST_DB}`);
  await c.end();
}
console.log("db created");
execSync("npx prisma migrate deploy", { cwd: APP, env: { ...process.env, DATABASE_URL: TEST_URL }, stdio: "pipe" });
execSync("npx tsx prisma/seed.ts", {
  cwd: APP,
  env: { ...process.env, DATABASE_URL: TEST_URL, DEV_SUPERADMIN_EMAIL: "dev-admin@dars-e-nizami.local", DEV_SUPERADMIN_PASSWORD: "DevAdmin-2026" },
  stdio: "pipe",
});
console.log("seeded");

const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
  cwd: APP,
  env: { ...process.env, DATABASE_URL: TEST_URL },
  stdio: ["ignore", "pipe", "pipe"],
});
const log = cwStream("/tmp/repro-server.log");
server.stdout.pipe(log);
server.stderr.pipe(log);
for (let i = 0; i < 90; i++) {
  try {
    const r = await fetch(`${BASE}/api/health`);
    if (r.ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 600));
}
console.log("server up");

// login
const login = await fetch(`${BASE}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" }),
});
const cookie = login.headers.getSetCookie()[0].split(";")[0];
console.log("login", login.status);

const api = async (method, path, body) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json().catch(() => null) };
};

const subject = (await api("GET", "/api/admin/subjects")).json?.data?.subjects?.[0];
const authorRes = await api("POST", "/api/admin/authors", { nameAr: "مؤلف آزمایشی", nameUr: "مصنفِ آزمائشی", nameEn: "Repro Author" });
console.log("author create:", authorRes.status, JSON.stringify(authorRes.json).slice(0, 150));
const author = authorRes.json?.data?.author;
const book = (await api("POST", "/api/admin/books", {
  slug: "kitab-repro-test",
  titleAr: "كتاب التجربة",
  titleUr: "کتابِ آزمائش",
  authorId: author.id,
  subjectId: subject.id,
  descriptionUr: "دوبارہ پیداوار کے لیے آزمائشی کتاب۔",
})).json?.data?.book;
console.log("book", book?.slug, "subject", subject?.slug);

// fetch the page BEFORE creation (cache-negative probe)
const pre = await fetch(`${BASE}/read/REPRO-LONG-01`);
console.log("pre-creation fetch:", pre.status);

// create the lesson (draft)
const create = await api("POST", "/api/admin/lessons", {
    uniqueLessonCode: "REPRO-LONG-01",
    bookId: book.id,
    subjectId: subject.id,
    orderIndex: 1,
    titleUr: "دوبارہ پیداوار — طویل",
  blocks: [
    { type: "ARABIC_PASSAGE", data: { textAr: "متنِ آزمائشی" }, sectionKey: "ARABIC_TEXT" },
    { type: "URDU_TRANSLATION", data: { textUr: "آزمائشی ترجمہ", arabicBlockOrder: 1 } },
  ],
});
const id = create.json?.data?.lesson?.id;
console.log("create", create.status, id && "id ok");

// fetch while draft (expected 404)
const draftFetch = await fetch(`${BASE}/read/REPRO-LONG-01`);
console.log("draft fetch:", draftFetch.status);

// publish via dual approvals
await api("POST", `/api/admin/lessons/${id}/transition`, { toStatus: "SUBMITTED_FOR_REVIEW" });
const a = (await api("POST", "/api/admin/reviews", { lessonId: id, reviewType: "ACADEMIC" })).json?.data?.assignment?.id;
const l = (await api("POST", "/api/admin/reviews", { lessonId: id, reviewType: "LANGUAGE_UR" })).json?.data?.assignment?.id;
await api("PUT", "/api/admin/reviews", { assignmentId: a, outcome: "APPROVED", arabicQuotationVerified: true, urduTranslationVerified: true, citationsVerified: true, copyrightVerified: true });
await api("PUT", "/api/admin/reviews", { assignmentId: l, outcome: "APPROVED", urduTranslationVerified: true, copyrightVerified: true });
const ap = await api("POST", `/api/admin/lessons/${id}/transition`, { toStatus: "APPROVED" });
const pub = await api("POST", `/api/admin/lessons/${id}/transition`, { toStatus: "PUBLISHED" });
console.log("approve", ap.status, "publish", pub.status, pub.json?.data?.to);

// confirm DB state directly
const db = new Client({ host: "127.0.0.1", port: 5433, user: "z", database: TEST_DB });
await db.connect();
const row = await db.query(`SELECT "publicationStatus", "deletedAt", "uniqueLessonCode" FROM "Lesson" WHERE "uniqueLessonCode"='REPRO-LONG-01'`);
console.log("DB row:", JSON.stringify(row.rows[0]));
await db.end();

const post = await fetch(`${BASE}/read/REPRO-LONG-01`);
const html = await post.text();
console.log("post-publish fetch:", post.status, "has فقرہ:", html.includes("فقرہ"), "len:", html.length);

await new Promise((r) => setTimeout(r, 4000));
const post2 = await fetch(`${BASE}/read/REPRO-LONG-01`);
const html2 = await post2.text();
console.log("post-publish fetch (retry+4s):", post2.status, "has فقرہ:", html2.includes("فقرہ"), "len:", html2.length);

// control lesson: create, publish, fetch — NEVER fetched before publish
const create2 = await api("POST", "/api/admin/lessons", {
  uniqueLessonCode: "REPRO-CTRL-01",
  bookId: book.id,
  subjectId: subject.id,
  orderIndex: 2,
  titleUr: "کنٹرول — بغیر پہلے کی تلاش",
  blocks: [
    { type: "ARABIC_PASSAGE", data: { textAr: "متنِ کنٹرول" }, sectionKey: "ARABIC_TEXT" },
    { type: "URDU_TRANSLATION", data: { textUr: "ترجمۂ کنٹرول", arabicBlockOrder: 1 } },
  ],
});
const id2 = create2.json?.data?.lesson?.id;
await api("POST", `/api/admin/lessons/${id2}/transition`, { toStatus: "SUBMITTED_FOR_REVIEW" });
const a2 = (await api("POST", "/api/admin/reviews", { lessonId: id2, reviewType: "ACADEMIC" })).json?.data?.assignment?.id;
const l2 = (await api("POST", "/api/admin/reviews", { lessonId: id2, reviewType: "LANGUAGE_UR" })).json?.data?.assignment?.id;
await api("PUT", "/api/admin/reviews", { assignmentId: a2, outcome: "APPROVED", arabicQuotationVerified: true, urduTranslationVerified: true, citationsVerified: true, copyrightVerified: true });
await api("PUT", "/api/admin/reviews", { assignmentId: l2, outcome: "APPROVED", urduTranslationVerified: true, copyrightVerified: true });
await api("POST", `/api/admin/lessons/${id2}/transition`, { toStatus: "APPROVED" });
const pub2 = await api("POST", `/api/admin/lessons/${id2}/transition`, { toStatus: "PUBLISHED" });
console.log("control publish:", pub2.status, pub2.json?.data?.to);
const ctrl = await fetch(`${BASE}/read/REPRO-CTRL-01`);
const ctrlHtml = await ctrl.text();
console.log("control fetch (never prefetched):", ctrl.status, "has فقرہ:", ctrlHtml.includes("فقرہ"));

server.kill();
process.exit(0);
