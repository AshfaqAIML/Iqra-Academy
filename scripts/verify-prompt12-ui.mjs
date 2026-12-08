#!/usr/bin/env node
/**
 * Prompt 12 — HTTP-level UI/API spot checks (production build server).
 * Verifies: reader rendering of the new CH2 lessons (exercise badges, MCQ),
 * the admin production API (overview, book report, quality gate) and the
 * admin production page HTML.
 * Run with the server on 127.0.0.1:3000:  node scripts/verify-prompt12-ui.mjs
 */
const BASE = "http://127.0.0.1:3000";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };

function client() {
  let cookie = "";
  return {
    async call(method, path) {
      const res = await fetch(BASE + path, {
        method,
        headers: cookie ? { cookie } : {},
        redirect: "manual",
      });
      const setCookie = res.headers.get("set-cookie");
      if (setCookie) cookie = setCookie.split(";")[0];
      let body = null;
      try {
        body = await res.json();
      } catch {
        body = null;
      }
      if (!body && res.headers.get("content-type")?.includes("text/html")) {
        body = await res.text();
      }
      return { status: res.status, body };
    },
  };
}

const results = [];
function check(name, cond, extra = "") {
  results.push([cond ? "PASS" : "FAIL", name, extra]);
  if (!cond) process.exitCode = 1;
}

const admin = client();

// 1. login
const login = await fetch(BASE + "/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(ADMIN),
});
const setCookie = login.headers.get("set-cookie");
check("admin login", login.status === 200, `status=${login.status}`);
if (setCookie) {
  // reuse cookie
  const c = setCookie.split(";")[0];
  admin.call = admin.call.bind(admin);
  // patch: set cookie on the client
  Object.defineProperty(admin, "_cookie", { value: c, writable: true });
}
const COOKIE = setCookie ? setCookie.split(";")[0] : "";

async function authed(path) {
  const res = await fetch(BASE + path, { headers: { cookie: COOKIE }, redirect: "manual" });
  const text = await res.text();
  return { status: res.status, text };
}

// 2. public reader pages for the three new lessons
for (const code of ["SARF-MZ-CH02-L01", "SARF-MZ-CH02-L02", "SARF-MZ-CH02-L03"]) {
  const res = await fetch(`${BASE}/ur/read/${code}`, { redirect: "manual" });
  const html = await res.text();
  check(`reader ${code} renders (200)`, res.status === 200, `status=${res.status}`);
  check(`reader ${code} shows exercise category badge`, html.includes("بنیادی فہم"));
  check(`reader ${code} shows MCQ badge`, html.includes("کثیر الاختیاری"));
  check(`reader ${code} shows summary section`, html.includes("خلاصۂ سبق"));
}

// MCQ options rendered in L01's reader HTML
const l01 = await (await fetch(`${BASE}/ur/read/SARF-MZ-CH02-L01`)).text();
check("reader L01 renders MCQ options (غائب مؤنث جمع)", l01.includes("غائب مؤنث جمع"));
check("reader L01 shows academic-integrity editor note", l01.includes("اکادمی کی تحریر کردہ"));

// 3. admin production API
const overview = await authed("/api/admin/production");
let ov = null;
try { ov = JSON.parse(overview.text); } catch {}
check("production API overview 200", overview.status === 200, `status=${overview.status}`);
const mizanRow = ov?.data?.books?.find((b) => b.slug === "mizan-as-sarf");
check("overview lists mizan-as-sarf with 24 required topics", mizanRow?.requiredTopics === 24, String(mizanRow?.requiredTopics));
check("overview mizan covered 20/24 (CH1+CH2)", mizanRow?.coveredTopics === 20, String(mizanRow?.coveredTopics));
check("overview mizan 5 lessons published", mizanRow?.lessonsPublished === 5, String(mizanRow?.lessonsPublished));

const report = await authed("/api/admin/production?book=mizan-as-sarf");
let rp = null;
try { rp = JSON.parse(report.text); } catch {}
check("book report 200", report.status === 200);
const ch2 = rp?.data?.report?.chapters?.find((c) => c.orderIndex === 2);
const ch3 = rp?.data?.report?.chapters?.find((c) => c.orderIndex === 3);
check("CH2 report: COMPLETE status", ch2?.status === "COMPLETE", String(ch2?.status));
check("CH2 report: 15/15 topics, 0 missing", ch2?.coveredTopics?.length === 15 && ch2?.missingTopics?.length === 0);
check("CH3 report: honest TOPICS_MAPPED (no lessons yet), 4 missing", ch3?.status === "TOPICS_MAPPED" && ch3?.missingTopics?.length === 4, `${ch3?.status} missing=${ch3?.missingTopics?.length}`);

const quality = await authed("/api/admin/production?book=mizan-as-sarf&quality=1");
let ql = null;
try { ql = JSON.parse(quality.text); } catch {}
const qRows = ql?.data?.quality ?? [];
check("quality gate: 5 lesson rows", qRows.length === 5, String(qRows.length));
const ch2Quality = qRows.filter((q) => q.code.startsWith("SARF-MZ-CH02"));
check("quality gate: 3 CH2 lessons PASS", ch2Quality.length === 3 && ch2Quality.every((q) => q.passesGate));
const demoQuality = qRows.filter((q) => q.code.startsWith("SARF-MZ-CH01"));
check("quality gate: CH1 demos honestly NOT passing (unlabelled exercises)", demoQuality.every((q) => !q.passesGate));

// 4. admin production page HTML
const page = await authed("/ur/admin/production");
check("admin production page renders", page.status === 200, `status=${page.status}`);
check("page shows chapter status chips", page.text.includes("مکمل"));
check("page shows missing-topics block for CH3", page.text.includes("متروک (غیر مغطا) موضوعات"));
check("page shows quality gate table", page.text.includes("سبق کے معیار کا گیٹ"));

// summary
console.log("");
for (const [st, name, extra] of results) console.log(`${st} — ${name}${extra ? ` (${extra})` : ""}`);
const failed = results.filter(([st]) => st === "FAIL").length;
console.log(`\n${failed === 0 ? "ALL UI CHECKS PASSED" : failed + " UI CHECKS FAILED"}`);
process.exit(failed === 0 ? 0 : 1);
