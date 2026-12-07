#!/usr/bin/env node
/** True HMR verification: edit a client component while the page is open and
 *  watch the DOM update without any reload. Restores the original file. */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";
import fs from "node:fs";

const FILE = "/home/z/my-project/Dars-e-Nizami-Online-Academy/src/components/layout/FooterYear.tsx";
const BASE = process.env.PREVIEW_BASE ?? "http://127.0.0.1:3000";
const original = fs.readFileSync(FILE, "utf8");
let restored = false;
const restore = () => { if (!restored) { fs.writeFileSync(FILE, original); restored = true; } };
process.on("exit", restore);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const wsErrors = [];
page.on("console", (m) => {
  const t = m.text();
  if (t.includes("hmr") && (m.type() === "error")) wsErrors.push(t.slice(0, 120));
});

try {
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(2000); // hydration + HMR socket settle

  const hasProbe = () => page.locator("[data-hmr-probe]").count();
  if (await hasProbe()) throw new Error("probe already present?!");
  console.log("PASS | baseline page open, no probe present");

  // live edit while the page stays open
  const patched = original.replace(
    "return <>{year}</>;",
    'return <>{year}<span data-hmr-probe="1" hidden /></>;',
  );
  if (patched === original) throw new Error("patch target not found");
  fs.writeFileSync(FILE, patched);
  console.log("file edited, waiting for live DOM update…");

  await page.waitForSelector("[data-hmr-probe]", { state: "attached", timeout: 45000 });
  console.log("PASS | DOM updated live (no reload) after source edit");

  // revert and confirm removal, again without reload
  fs.writeFileSync(FILE, original);
  restored = true;
  await page.waitForSelector("[data-hmr-probe]", { state: "detached", timeout: 45000 });
  console.log("PASS | revert propagated live");

  console.log(wsErrors.length === 0
    ? "PASS | no HMR websocket errors during the session"
    : `FAIL | ${wsErrors.length} HMR websocket errors`);
  process.exit(wsErrors.length === 0 ? 0 : 1);
} catch (e) {
  console.log("FAIL |", String(e).slice(0, 200));
  process.exit(1);
} finally {
  await browser.close().catch(() => {});
  restore();
}
