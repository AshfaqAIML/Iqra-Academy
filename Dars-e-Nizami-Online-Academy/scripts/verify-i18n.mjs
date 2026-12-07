#!/usr/bin/env node
/**
 * Bilingual platform verification (§11 QA) — Urdu + English interface,
 * RTL/LTR, themes, persistence, content separation, authenticated areas.
 * Live dev server (port 3000) + real PostgreSQL + headless Chromium.
 * Screenshots → download/i18n-screenshots/
 */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PREVIEW_BASE ?? "http://127.0.0.1:3000";
const OUT = "/home/z/my-project/download/i18n-screenshots";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };
const RUN = Date.now();
const STUDENT = {
  email: `i18n.check.${RUN}@dars-e-nizami.local`,
  password: "Test#Pass#2026x",
  displayName: "i18n Check",
};
const PROFILE_USER = {
  email: `i18n.profile.${RUN}@dars-e-nizami.local`,
  password: "Test#Pass#2026x",
  displayName: "i18n Profile",
};

const results = [];
const ok = (name) => results.push(["PASS", name]);
const fail = (name, detail) => results.push(["FAIL", `${name} — ${detail}`]);
const check = async (name, fn) => {
  try {
    await fn();
    ok(name);
  } catch (e) {
    fail(name, e.message?.slice(0, 200));
  }
};
const shot = async (page, name) =>
  page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

async function newPage(ctxOpts = {}) {
  const context = await browser.newContext(ctxOpts);
  const page = await context.newPage();
  return { context, page };
}

// ---------- 1. Public interface: direction, language, mixed-language ----------
await check("UR root: html lang=ur dir=rtl + Urdu nav", async () => {
  const { page, context } = await newPage({ viewport: { width: 1600, height: 900 } });
  await page.goto(`${BASE}/ur`, { waitUntil: "networkidle" });
  const html = await page.getAttribute("html", "dir");
  const lang = await page.getAttribute("html", "lang");
  if (html !== "rtl" || lang !== "ur") throw new Error(`dir=${html} lang=${lang}`);
  if (!(await page.locator("nav >> text=علومِ اسلامیہ").first().isVisible()))
    throw new Error("Urdu nav item missing");
  await shot(page, "01-ur-home");
  await context.close();
});

await check("EN root: html lang=en dir=ltr + English nav", async () => {
  const { page, context } = await newPage({ viewport: { width: 1600, height: 900 } });
  await page.goto(`${BASE}/en`, { waitUntil: "networkidle" });
  const html = await page.getAttribute("html", "dir");
  const lang = await page.getAttribute("html", "lang");
  if (html !== "ltr" || lang !== "en") throw new Error(`dir=${html} lang=${lang}`);
  if (!(await page.locator("nav >> text=Islamic Sciences").first().isVisible()))
    throw new Error("English nav item missing");
  const navText = await page.locator("nav").first().innerText();
  if (navText.includes("علومِ اسلامیہ")) throw new Error("Urdu label leaked into EN nav");
  await shot(page, "02-en-home");
  await context.close();
});

await check("EN programme page shows backfilled English titles", async () => {
  const { page, context } = await newPage();
  await page.goto(`${BASE}/en/programmes/three-year`, { waitUntil: "networkidle" });
  const body = await page.locator("h1").first().innerText();
  if (!/Three-Year/i.test(body)) throw new Error(`h1 was: ${body}`);
  await shot(page, "03-en-programme");
  await context.close();
});

// ---------- 2. Language switcher: path preservation, no homepage reload ----------
await check("Switcher preserves current page (en/curricula → ur/curricula)", async () => {
  const { page, context } = await newPage();
  await page.goto(`${BASE}/en/curricula`, { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: /اردو/ }).click();
  await page.waitForURL("**/ur/curricula");
  if ((await page.getAttribute("html", "dir")) !== "rtl") throw new Error("dir not rtl after switch");
  await shot(page, "04-ur-curricula-after-switch");
  await context.close();
});

await check("Switcher preserves deep reading context (lesson page)", async () => {
  const { page, context } = await newPage();
  await page.goto(`${BASE}/ur/read/SARF-MZ-CH01-L01`, { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: "English" }).click();
  await page.waitForURL("**/en/read/SARF-MZ-CH01-L01");
  if ((await page.getAttribute("html", "dir")) !== "ltr") throw new Error("dir not ltr after switch");
  await shot(page, "05-en-reader-after-switch");
  await context.close();
});

// ---------- 3. Persistence ----------
await check("Guest persistence: NEXT_LOCALE cookie redirects root to /en", async () => {
  const { page, context } = await newPage();
  await page.goto(`${BASE}/en/subjects`, { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: "اردو" }).click();
  await page.waitForURL("**/ur/subjects");
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" }); // same context (cookie set)
  if (!page.url().includes("/ur")) throw new Error(`root went to ${page.url()}`);
  await context.close();
});

await check("First visit: Accept-Language en → /en, ur → /ur", async () => {
  const c1 = await browser.newContext({ locale: "en-US" });
  const p1 = await c1.newPage();
  await p1.goto(BASE, { waitUntil: "networkidle" });
  if (!p1.url().includes("/en")) throw new Error(`en-US went to ${p1.url()}`);
  const c2 = await browser.newContext({ locale: "ur-PK" });
  const p2 = await c2.newPage();
  await p2.goto(BASE, { waitUntil: "networkidle" });
  if (!p2.url().includes("/ur")) throw new Error(`ur-PK went to ${p2.url()}`);
  await c1.close(); await c2.close();
});

// ---------- 4. Theme × locale independence + overflow ----------
for (const theme of ["navy", "parchment", "emerald"]) {
  for (const locale of ["ur", "en"]) {
    await check(`Theme ${theme} × ${locale}: applies, no horizontal overflow`, async () => {
      const { page, context } = await newPage();
      await page.goto(`${BASE}/${locale}`, { waitUntil: "networkidle" });
      await page.evaluate((t) => {
        localStorage.setItem("dna-theme", t);
        document.documentElement.setAttribute("data-theme", t);
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      const active = await page.getAttribute("html", "data-theme");
      if (active !== theme) throw new Error(`data-theme=${active}`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 2) throw new Error(`horizontal overflow ${overflow}px`);
      await context.close();
    });
  }
}

await check("Changing locale keeps theme; changing theme keeps locale", async () => {
  const { page, context } = await newPage();
  await page.goto(`${BASE}/en`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.setItem("dna-theme", "navy"));
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("radio", { name: /اردو/ }).click();
  await page.waitForURL("**/ur");
  const theme = await page.getAttribute("html", "data-theme");
  if (theme !== "navy") throw new Error(`theme reset to ${theme} after locale switch`);
  await page.getByRole("radio", { name: "پارچمنٹ" }).click(); // theme switcher
  const theme2 = await page.getAttribute("html", "data-theme");
  if (theme2 !== "parchment") throw new Error(`theme did not change: ${theme2}`);
  if (!page.url().includes("/ur")) throw new Error(`locale changed: ${page.url()}`);
  await context.close();
});

// ---------- 5. Content separation (§4) ----------
await check("EN reader keeps Arabic passage + Urdu translation + English chrome", async () => {
  const { page, context } = await newPage();
  await page.goto(`${BASE}/en/read/SARF-MZ-CH01-L01`, { waitUntil: "networkidle" });
  const arabic = await page.locator(".arabic-passage, [dir='ar']").count();
  const urdu = await page.locator(".font-urdu, .urdu-passage").count();
  if (arabic === 0) throw new Error("no Arabic passage blocks");
  if (urdu === 0) throw new Error("no Urdu translation/content blocks");
  await shot(page, "06-en-reader-content-preserved");
  await context.close();
});

await check("404 page is translated per locale", async () => {
  const { page, context } = await newPage();
  const r1 = await page.goto(`${BASE}/en/nonexistent-xyz`);
  if (r1.status() !== 404) throw new Error(`EN 404 status ${r1.status()}`);
  await page.locator("text=Page not found").first().waitFor({ timeout: 10000 });
  await page.goto(`${BASE}/ur/nonexistent-xyz`);
  await page.locator("text=صفحہ موجود نہیں").first().waitFor({ timeout: 10000 });
  await context.close();
});

// ---------- 6. Authenticated student flow + login locale restore ----------
await check("Register (preferredLanguage=en) → login lands on /en/dashboard", async () => {
  const { page, context } = await newPage();
  const reg = await page.request.post(`${BASE}/api/auth/register`, {
    data: { ...STUDENT, preferredLanguage: "en" },
  });
  const regBody = await reg.json();
  if (!regBody.ok) throw new Error(`register failed: ${JSON.stringify(regBody).slice(0, 160)}`);
  await page.goto(`${BASE}/ur/login`, { waitUntil: "networkidle" });
  await shot(page, "07-ur-login");
  // logout first (register auto-logged? register API returns session cookie — clear it)
  const logout = await page.request.post(`${BASE}/api/auth/logout`);
  if (!logout.ok()) throw new Error("logout failed");
  await page.goto(`${BASE}/ur/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"], input[type="email"]', STUDENT.email);
  await page.fill('input[type="password"]', STUDENT.password);
  await page.getByRole("button", { name: /داخل|Sign|login|لاگ ان/i }).last().click();
  await page.waitForURL(/\/dashboard/, { timeout: 20000 });
  if (!page.url().includes("/en/dashboard"))
    throw new Error(`login restore failed, landed on ${page.url()}`);
  if ((await page.getAttribute("html", "dir")) !== "ltr") throw new Error("dir not ltr");
  await shot(page, "08-en-dashboard");
  await context.close();
});

await check("Student dashboard EN → switch to UR keeps dashboard context", async () => {
  const { page, context } = await newPage();
  await page.request.post(`${BASE}/api/auth/login`, { data: STUDENT });
  await page.goto(`${BASE}/en/dashboard`, { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: /اردو/ }).click();
  await page.waitForURL("**/ur/dashboard");
  await shot(page, "09-ur-dashboard");
  await context.close();
});

await check("Profile PATCH persists preferredLanguage (cross-session sync)", async () => {
  const { page, context } = await newPage();
  // Fresh account (register with ur) so earlier tests' switcher PATCHes on
  // STUDENT cannot race this check.
  const reg = await page.request.post(`${BASE}/api/auth/register`, {
    data: { ...PROFILE_USER, preferredLanguage: "ur" },
  });
  const regBody = await reg.json();
  if (!regBody.ok) throw new Error(`register failed: ${JSON.stringify(regBody).slice(0, 140)}`);
  const login = await page.request.post(`${BASE}/api/auth/login`, { data: PROFILE_USER });
  const body1 = await login.json();
  if (!body1.ok) throw new Error(`login failed: ${JSON.stringify(body1).slice(0, 140)}`);
  if (body1.data.user.preferredLanguage !== "ur")
    throw new Error(`register preferredLanguage=ur not returned, got ${body1.data.user.preferredLanguage}`);
  const patch = await page.request.patch(`${BASE}/api/auth/me`, {
    data: { preferredLanguage: "en" },
  });
  if (!(await patch.json()).ok) throw new Error("PATCH /api/auth/me failed");
  const login2 = await page.request.post(`${BASE}/api/auth/login`, { data: PROFILE_USER });
  const body2 = await login2.json();
  if (!body2.ok) throw new Error(`login2 failed: ${JSON.stringify(body2).slice(0, 140)}`);
  if (body2.data.user.preferredLanguage !== "en")
    throw new Error(`profile language not persisted: ${body2.data.user.preferredLanguage}`);
  const setCookies = (await login2.headersArray()).filter(
    (h) => h.name.toLowerCase() === "set-cookie",
  );
  if (!setCookies.some((h) => h.value.includes("NEXT_LOCALE=en")))
    throw new Error("login did not restore NEXT_LOCALE=en cookie");
  await context.close();
});

// ---------- 7. Admin in both locales ----------
await check("Admin dashboard renders in EN and UR for SUPER_ADMIN", async () => {
  const { page, context } = await newPage();
  await page.request.post(`${BASE}/api/auth/login`, { data: ADMIN });
  await page.goto(`${BASE}/en/admin`, { waitUntil: "networkidle" });
  if ((await page.locator("h1").first().innerText()).length === 0) throw new Error("no h1");
  await shot(page, "10-en-admin");
  await page.goto(`${BASE}/ur/admin`, { waitUntil: "networkidle" });
  await shot(page, "11-ur-admin");
  await page.goto(`${BASE}/en/admin/curriculum`, { waitUntil: "networkidle" });
  await shot(page, "12-en-admin-curriculum");
  await context.close();
});

// ---------- 8. Mobile layout ----------
await check("Mobile 375px: hamburger visible, no horizontal overflow (both locales)", async () => {
  for (const locale of ["en", "ur"]) {
    const { page, context } = await newPage({
      viewport: { width: 375, height: 812 },
      isMobile: true,
    });
    await page.goto(`${BASE}/${locale}`, { waitUntil: "networkidle" });
    const hamburger = page.locator('button[aria-expanded]').first();
    if (!(await hamburger.isVisible())) throw new Error(`${locale}: no hamburger`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (overflow > 2) throw new Error(`${locale}: overflow ${overflow}px`);
    await shot(page, `13-${locale}-mobile-home`);
    await context.close();
  }
});

// ---------- 9. SEO ----------
await check("Sitemap emits /ur URLs with /en alternates; robots blocks private areas", async () => {
  const { page, context } = await newPage();
  const sitemap = await (await page.request.get(`${BASE}/sitemap.xml`)).text();
  if (!/<loc>[^<]*\/ur\/about<\/loc>/.test(sitemap))
    throw new Error("sitemap missing /ur/about");
  if (!sitemap.includes("en/about")) throw new Error("sitemap missing en alternates");
  const robots = await (await page.request.get(`${BASE}/robots.txt`)).text();
  if (!robots.includes("/*/admin")) throw new Error("robots not blocking locale-prefixed admin");
  await context.close();
});

await browser.close();

fs.writeFileSync(
  "/home/z/my-project/download/i18n-verification-results.json",
  JSON.stringify({ run: RUN, base: BASE, results }, null, 2),
);
const passed = results.filter((r) => r[0] === "PASS").length;
console.log(`\n===== I18N VERIFICATION: ${passed}/${results.length} passed =====`);
for (const [status, name] of results) console.log(`${status === "PASS" ? "✓" : "✗"} ${name}`);
if (passed !== results.length) process.exit(1);
