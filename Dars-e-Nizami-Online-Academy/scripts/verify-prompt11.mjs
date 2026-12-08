#!/usr/bin/env node
/**
 * Prompt 11 verification — chapter-level curriculum mapping surfaces:
 *   /ur/programmes/eight-year/curriculum — coverage sections + Tanzeem
 *       institutional reference + chapter lists + verified edition
 *   /ur/programmes/eight-year/years/6  — chapters + edition on the year page
 *   /ur/curricula/compare              — new comparison rows
 *   /en/programmes/eight-year/curriculum — English labels
 *   /en/admin/curriculum               — mapping stats + reference badge
 *   /api/admin/books?bookId=…           — chapter inventory API (60 kitab)
 *
 * Login happens through the real /api/auth/login (see verify-prompt10.mjs).
 * Screenshots → /home/z/my-project/download/prompt-11-screenshots/
 */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";
import fs from "node:fs";

const BASE = process.env.PREVIEW_BASE ?? "http://127.0.0.1:3000";
const OUT = "/home/z/my-project/download/prompt-11-screenshots";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };

const results = [];
function check(name, pass, note = "") {
  results.push({ name, pass, note });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? ` — ${note}` : ""}`);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();

  // ---------- public Urdu: eight-year curriculum document ----------
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const pageC = await ctx.newPage();
  let resp = null;
  try {
    resp = await pageC.goto(`${BASE}/ur/programmes/eight-year/curriculum`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await pageC.waitForTimeout(1500);
  } catch { /* recorded below */ }
  check("1. /ur/programmes/eight-year/curriculum renders (200)", resp?.status() === 200, `status=${resp?.status() ?? 0}`);
  // chapter titles live inside collapsed <details> — expand the first ones
  const details = pageC.locator("article details summary, td details summary");
  const nDetails = await details.count().catch(() => 0);
  if (nDetails > 0) await details.first().click().catch(() => {});
  const bodyC = (await pageC.locator("body").innerText().catch(() => "")) ?? "";
  check("2. covered-scope section «اس نصاب میں شامل» renders", bodyC.includes("اس نصاب میں شامل"), "");
  check("3. not-covered section «اس نصاب میں شامل نہیں» renders", bodyC.includes("اس نصاب میں شامل نہیں"), "");
  check("4. chapter coverage markers («نصابی ابواب کی فہرست» + «کتاب البیوع»)", bodyC.includes("نصابی ابواب کی فہرست") && bodyC.includes("کتاب البیوع"), `details expanded: ${nDetails > 0}`);
  check("5. verified edition «مکتبۃ البشرٰی کراچی» renders", bodyC.includes("مکتبۃ البشرٰی کراچی"), "");
  check("6. institutional reference section «ادارہ جاتی حوالہ نصابی ریکارڈ»", bodyC.includes("ادارہ جاتی حوالہ نصابی ریکارڈ"), "");
  check("7. Tanzeem-ul-Madaris record + VERIFIED badge", bodyC.includes("تنظیم المدارس اہل سنت پاکستان") && bodyC.includes("تصدیق شدہ"), "");
  await pageC.screenshot({ path: `${OUT}/curriculum-ur.png`, fullPage: true }).catch(() => {});

  // ---------- public Urdu: year 6 detail ----------
  const pageY = await ctx.newPage();
  let respY = null;
  try {
    respY = await pageY.goto(`${BASE}/ur/programmes/eight-year/years/6`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await pageY.waitForTimeout(1200);
  } catch { /* recorded below */ }
  check("8. /ur/programmes/eight-year/years/6 renders (200)", respY?.status() === 200, `status=${respY?.status() ?? 0}`);
  // expand the first collapsed chapter list on the year page
  const detailsY = pageY.locator("details summary");
  if ((await detailsY.count().catch(() => 0)) > 0) await detailsY.first().click().catch(() => {});
  const bodyY = (await pageY.locator("body").innerText().catch(() => "")) ?? "";
  check("9. year page: chapter list + Quduri kitab «کتاب الہبت»", bodyY.includes("نصابی ابواب کی فہرست") && bodyY.includes("کتاب الہبت"), "");
  check("10. year page: verified edition label «تصدیق شدہ ایڈیشن»", bodyY.includes("تصدیق شدہ ایڈیشن"), "");
  await pageY.screenshot({ path: `${OUT}/year6-ur.png`, fullPage: true }).catch(() => {});

  // ---------- public Urdu: compare table ----------
  const pageM = await ctx.newPage();
  let respM = null;
  try {
    respM = await pageM.goto(`${BASE}/ur/curricula/compare`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await pageM.waitForTimeout(1200);
  } catch { /* recorded below */ }
  check("11. /ur/curricula/compare renders (200)", respM?.status() === 200, `status=${respM?.status() ?? 0}`);
  const bodyM = (await pageM.locator("body").innerText().catch(() => "")) ?? "";
  check("12. compare: chapter-mapping row «باب وار نقشہ»", bodyM.includes("باب وار نقشہ"), "");
  check("13. compare: institutional references row + Tanzeem", bodyM.includes("ادارہ جاتی حوالے") && bodyM.includes("تنظیم المدارس اہل سنت پاکستان"), "");
  check("14. compare: covered/not-covered rows present", bodyM.includes("دائرۂ نصاب — شامل") && bodyM.includes("دائرۂ نصاب — شامل نہیں"), "");
  await pageM.screenshot({ path: `${OUT}/compare-ur.png`, fullPage: true }).catch(() => {});

  // ---------- public English: curriculum document ----------
  const pageE = await ctx.newPage();
  let respE = null;
  try {
    respE = await pageE.goto(`${BASE}/en/programmes/eight-year/curriculum`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await pageE.waitForTimeout(1200);
  } catch { /* recorded below */ }
  check("15. /en/programmes/eight-year/curriculum renders (200)", respE?.status() === 200, `status=${respE?.status() ?? 0}`);
  const bodyE = (await pageE.locator("body").innerText().catch(() => "")) ?? "";
  check("16. EN labels: covered/not-covered + institutional references", bodyE.includes("Not covered in this pathway") && bodyE.includes("Institutional reference syllabus records"), "");
  check("17. EN label: prescribed chapters count renders", /Prescribed chapters \(\d+\)/.test(bodyE), "");
  await pageE.screenshot({ path: `${OUT}/curriculum-en.png`, fullPage: true }).catch(() => {});

  // ---------- admin (login through the real API) ----------
  const actx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const login = await actx.request.post(`${BASE}/api/auth/login`, { data: ADMIN });
  check("18. login: dev-admin authenticates", login.status() === 200, `status=${login.status()}`);
  const pageA = await actx.newPage();
  let respA = null;
  try {
    respA = await pageA.goto(`${BASE}/en/admin/curriculum`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await pageA.waitForTimeout(1500);
  } catch { /* recorded below */ }
  check("19. /en/admin/curriculum renders (200)", respA?.status() === 200, `status=${respA?.status() ?? 0}`);
  const bodyA = (await pageA.locator("body").innerText().catch(() => "")) ?? "";
  check("20. admin stats: «Chapter mapping» row with counts", /Chapter mapping/.test(bodyA) && /\d+ chapters \(\d+ books\)/.test(bodyA), "");
  check("21. admin: Tanzeem institutional reference badge", bodyA.includes("Tanzeem-ul-Madaris Ahl-e-Sunnat Pakistan"), "");
  await pageA.screenshot({ path: `${OUT}/admin-curriculum-en.png`, fullPage: true }).catch(() => {});

  // ---------- admin API: chapter inventory by book (catalogue is paginated) ----------
  let bookId = null;
  for (let page = 1; page <= 6 && !bookId; page++) {
    const booksResp = await actx.request.get(`${BASE}/api/admin/books?page=${page}`);
    if (booksResp.status() !== 200) break;
    const data = await booksResp.json().catch(() => null);
    const books = data?.data?.books ?? [];
    bookId = books.find((b) => b.slug === "mukhtasar-al-quduri")?.id ?? null;
    if (!bookId && books.length === 0) break;
  }
  check("22. admin API: Mukhtasar al-Quduri found in catalogue", !!bookId, `id=${bookId}`);
  let chapterCount = -1;
  if (bookId) {
    const chResp = await actx.request.get(`${BASE}/api/admin/books?bookId=${bookId}`);
    if (chResp.status() === 200) {
      const data = await chResp.json().catch(() => null);
      chapterCount = data?.data?.chapters?.length ?? -1;
    }
  }
  check("23. admin API: book chapters endpoint returns 60 kitab", chapterCount === 60, `chapters=${chapterCount}`);
  await ctx.close();
  await actx.close();
  await browser.close();

  const failed = results.filter((r) => !r.pass).length;
  console.log(`\n${failed === 0 ? "ALL PASS" : "FAILURES"}: ${results.length - failed}/${results.length} passed`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
