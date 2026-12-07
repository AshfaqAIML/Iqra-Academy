#!/usr/bin/env node
/** Live-preview theme check — default emerald + runtime switching + persistence. */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";

const BASE = process.env.PREVIEW_BASE ?? "http://127.0.0.1:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));

const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"} | ${name}${detail ? " | " + detail : ""}`);
};

await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
const initial = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
check("default theme is emerald", initial === "emerald", `data-theme=${initial}`);

const pick = (needle) => page.locator(`[role="radio"][title*="${needle}"]`).first();

await pick("پارچمنٹ").click();
let t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
check("switch to parchment", t === "parchment", `data-theme=${t}`);

await pick("نیوی").click();
t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
check("switch to navy", t === "navy", `data-theme=${t}`);

await pick("زمرد").click();
t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
check("switch back to emerald", t === "emerald", `data-theme=${t}`);

const bgEmerald = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
await pick("پارچمنٹ").click();
const bgParchment = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
check("theme swap changes surface tokens", bgEmerald !== bgParchment, `${bgEmerald} -> ${bgParchment}`);

await page.reload({ waitUntil: "networkidle", timeout: 60000 });
t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
check("selection persists after reload", t === "parchment", `data-theme=${t}`);

check("no uncaught page errors", errors.length === 0, errors.slice(0, 2).join("; "));

await browser.close();
const passed = results.filter(Boolean).length;
console.log(`SUMMARY ${passed}/${results.length} passed`);
process.exit(passed === results.length ? 0 : 1);
