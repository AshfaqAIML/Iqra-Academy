#!/usr/bin/env node
/**
 * Prompt 10 admin-CMS verification — the two new admin sections render for a
 * logged-in administrator and the client-side data loading works through the
 * real admin APIs:
 *   /en/admin/videos   — video resources CMS (list + form + playlist manager)
 *   /en/admin/glossary — glossary CMS (seeded Sarf terms visible)
 *
 * Login happens through the real /api/auth/login (the context's request
 * shares the session cookie with its pages, as in verify-prompt9.mjs).
 * Screenshots → /home/z/my-project/download/prompt-10-screenshots/
 */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";
import fs from "node:fs";

const BASE = process.env.PREVIEW_BASE ?? "http://127.0.0.1:3000";
const OUT = "/home/z/my-project/download/prompt-10-screenshots";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };

const results = [];
function check(name, pass, note = "") {
  results.push({ name, pass, note });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? ` — ${note}` : ""}`);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const login = await ctx.request.post(`${BASE}/api/auth/login`, { data: ADMIN });
  check("1. login: dev-admin authenticates through the real login flow", login.status() === 200, `status=${login.status()}`);

  // ---------- /en/admin/videos ----------
  const pageV = await ctx.newPage();
  let videosResp = null;
  try {
    videosResp = await pageV.goto(`${BASE}/en/admin/videos`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await pageV.waitForTimeout(1500);
  } catch { /* recorded below */ }
  const videosStatus = videosResp?.status() ?? 0;
  check("2. /en/admin/videos renders (200) for the admin", videosStatus === 200, `status=${videosStatus}`);
  const h1v = (await pageV.locator("h1").first().textContent().catch(() => "")) ?? "";
  check("3. videos page: h1 marker «Video resources»", h1v.includes("Video resources"), `h1="${h1v.trim()}"`);
  const formMarker = (await pageV.locator("form label").allInnerTexts().catch(() => [])) ?? [];
  const hasYoutubeField = formMarker.some((t) => t.includes("YouTube URL"));
  const hasPositionField = formMarker.some((t) => t.includes("Position in playlist"));
  check("4. videos page: create form present (YouTube URL + position fields)", hasYoutubeField && hasPositionField, `${formMarker.length} labels`);
  const bodyV = (await pageV.locator("body").innerText().catch(() => "")) ?? "";
  // Either state is honest: the empty state (no videos yet) OR the real list
  // (the parallel public-UI agent seeds real video resources mid-flight).
  const playlistsPanel = bodyV.includes("Playlists (") || bodyV.includes("پلے لسٹس (");
  const listOrEmpty = bodyV.includes("No video resources have been added yet") || bodyV.includes("No video on this page matches the filters") || (await pageV.locator("table").count()) > 0;
  check("5. videos page: playlist manager + honest list/empty state present", playlistsPanel && listOrEmpty,
    `playlists panel: ${playlistsPanel}, list/empty state: ${listOrEmpty}`);
  await pageV.screenshot({ path: `${OUT}/admin-videos-en.png`, fullPage: true }).catch(() => {});

  // ---------- /en/admin/glossary ----------
  const pageG = await ctx.newPage();
  let glossResp = null;
  try {
    glossResp = await pageG.goto(`${BASE}/en/admin/glossary`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await pageG.waitForTimeout(1500);
  } catch { /* recorded below */ }
  const glossStatus = glossResp?.status() ?? 0;
  check("6. /en/admin/glossary renders (200) for the admin", glossStatus === 200, `status=${glossStatus}`);
  const h1g = (await pageG.locator("h1").first().textContent().catch(() => "")) ?? "";
  check("7. glossary page: h1 marker «Glossary of terms»", h1g.includes("Glossary of terms"), `h1="${h1g.trim()}"`);
  // the seeded Sarf rows load client-side through /api/admin/glossary
  const hasSeededTerm = await pageG.locator("table tbody tr", { hasText: "فَتَحَ" }).count().catch(() => 0);
  check("8. glossary page: seeded lesson term فَتَحَ renders via the admin API", hasSeededTerm > 0, `rows=${hasSeededTerm}`);
  const bodyG = (await pageG.locator("body").innerText().catch(() => "")) ?? "";
  check("9. glossary page: category badge + total count visible",
    bodyG.includes("Morphology (Sarf)") && bodyG.includes("Glossary terms (21)"),
    `Sarf badge: ${bodyG.includes("Morphology (Sarf)")}, total 21: ${bodyG.includes("Glossary terms (21)")}`);
  await pageG.screenshot({ path: `${OUT}/admin-glossary-en.png`, fullPage: true }).catch(() => {});

  // ---------- Urdu variant ----------
  const pageU = await ctx.newPage();
  let urResp = null;
  try {
    urResp = await pageU.goto(`${BASE}/ur/admin/videos`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await pageU.waitForTimeout(1200);
  } catch { /* recorded below */ }
  const urStatus = urResp?.status() ?? 0;
  const h1u = (await pageU.locator("h1").first().textContent().catch(() => "")) ?? "";
  check("10. /ur/admin/videos renders (200) with Urdu h1 «ویڈیو وسائل»",
    urStatus === 200 && h1u.includes("ویڈیو وسائل"), `status=${urStatus} h1="${h1u.trim()}"`);
  await pageU.screenshot({ path: `${OUT}/admin-videos-ur.png`, fullPage: true }).catch(() => {});

  await browser.close();

  const failed = results.filter((r) => !r.pass).length;
  console.log(`\n=== ${results.length - failed}/${results.length} checks passed ===`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
