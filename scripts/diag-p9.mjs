#!/usr/bin/env node
/** Diagnose which AUTO question ends up with autoScore=null: submit DB-key
 * verbatim answers for every AUTO question, print per-question outcomes. */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { Client } = require("/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/pg");

const BASE = "http://127.0.0.1:3000";
const RUN = Date.now();
const c = new Client({ host: "127.0.0.1", port: 5433, user: "z", database: "darsacademy" });
await c.connect();

async function sql(q, params = []) { return (await c.query(q, params)).rows; }

// register temp student via API (session cookie)
const res = await fetch(`${BASE}/api/auth/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: `diag.${RUN}@dars-e-nizami.local`, password: "Test#Pass#2026x", displayName: "Diag", preferredLanguage: "ur" }),
});
const cookie = res.headers.get("set-cookie")?.split(";")[0] ?? "";
const user = (await (await fetch(`${BASE}/api/auth/me`, { headers: { cookie } })).json())?.data?.user;
console.log("registered:", res.status, user?.id);

const start = await (await fetch(`${BASE}/api/exams/mizan-as-sarf-01`, { method: "POST", headers: { cookie } })).json();
console.log("start status: attempt", start?.data?.attempt?.id, "questions:", start?.data?.attempt?.answers?.length);

// verbatim answers from DB keys for AUTO questions; skip rubric ones
const rows = await sql(`
  SELECT q.id, q."type", q."gradingMode", k."correctAnswer", k."rubricUr"
  FROM "Question" q LEFT JOIN "AnswerKey" k ON k."questionId" = q.id
  WHERE q."learningObjectiveUr" = 'ch1-sarf-exam-v1' ORDER BY q."createdAt"`);
const answers = [];
for (const q of rows) {
  if (q.gradingMode === "RUBRIC") continue;
  if (q.type === "MATCHING") {
    // copy key pairs VERBATIM (left id -> right id)
    answers.push({ questionId: q.id, answer: { pairs: q.correctAnswer.pairs } });
  } else if (q.type === "MULTI_SELECT") {
    answers.push({ questionId: q.id, answer: { indexes: q.correctAnswer.indexes } });
  } else if (q.type === "MCQ" || q.type === "TRUE_FALSE") {
    answers.push({ questionId: q.id, answer: { index: q.correctAnswer.index } });
  } else {
    answers.push({ questionId: q.id, answer: { text: q.correctAnswer.text } });
  }
}
console.log("submitting", answers.length, "verbatim AUTO answers");

const sub = await (await fetch(`${BASE}/api/exams/mizan-as-sarf-01`, {
  method: "PUT",
  headers: { "Content-Type": "application/json", cookie },
  body: JSON.stringify({ answers }),
})).json();
const per = sub?.data?.detail?.perQuestion ?? [];
for (const p of per) {
  if (p.gradingMode === "AUTO" || p.autoScore !== null) {
    console.log(p.type.padEnd(28), "marks", p.marks, "autoScore", p.autoScore, "teacherScore", p.teacherScore, "gradingMode(view)", p.gradingMode);
  } else {
    console.log(p.type.padEnd(28), "marks", p.marks, "autoScore", p.autoScore, "teacherScore", p.teacherScore, "gradingMode(view)", p.gradingMode, "<-- RUBRIC (skipped)");
  }
}
const sum = per.reduce((t, p) => t + (p.autoScore ?? 0), 0);
console.log("AUTO sum:", sum, "/ 14");

// cleanup diag user
await sql(`DELETE FROM "User" WHERE email = $1`, [`diag.${RUN}@dars-e-nizami.local`]);
console.log("cleaned up diag user");
await c.end();
