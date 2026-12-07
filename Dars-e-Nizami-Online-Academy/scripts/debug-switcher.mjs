#!/usr/bin/env node
/** Debug: why does the language-switcher radio click time out on /en/subjects? */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";

const BASE = "http://127.0.0.1:3000";
const browser = await chromium.launch();

for (const path of ["/en/subjects", "/en/dashboard"]) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 150)}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 150)}`);
  });
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });

  const radio = page.getByRole("radio", { name: /اردو/ });
  console.log(`\n=== ${path} ===`);
  console.log("radio count:", await page.locator('button[role="radio"]').count());
  try {
    await radio.click({ timeout: 6000 });
    console.log("plain click OK");
    await page.waitForURL("**/ur**", { timeout: 8000 });
    console.log("navigated to:", page.url());
  } catch (e) {
    console.log("PLAIN CLICK FAILED:\n", e.message);
    // retry with force
    try {
      await radio.click({ timeout: 6000, force: true });
      console.log("force click OK");
      await page.waitForURL("**/ur**", { timeout: 8000 });
      console.log("navigated to:", page.url());
    } catch (e2) {
      console.log("FORCE CLICK FAILED:\n", e2.message.slice(0, 400));
    }
  }
  if (errors.length) console.log("page errors:", errors.slice(0, 4));
  else console.log("no page errors");
  await context.close();
}
await browser.close();
