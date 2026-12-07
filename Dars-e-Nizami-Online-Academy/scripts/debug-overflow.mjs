#!/usr/bin/env node
/** Debug 2: (a) which t() namespace triggers IntlError INVALID_KEY?
 *  (b) which elements overflow the viewport horizontally on EN pages? */
import { chromium } from "/home/z/my-project/Dars-e-Nizami-Online-Academy/node_modules/playwright/index.mjs";
import fs from "node:fs";

const BASE = "http://127.0.0.1:3000";

// ---- (a) namespace audit: every dotted namespace must resolve to an object ----
const en = JSON.parse(fs.readFileSync("messages/en.json", "utf8"));
const srcFiles = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(p);
    else if (/\.(tsx|ts)$/.test(e.name)) srcFiles.push(p);
  }
};
walk("src");
const namespaces = new Set();
const re = /(?:useTranslations|getTranslations)\(\s*["']([a-zA-Z0-9_.]+)["']/g;
for (const f of srcFiles) {
  const content = fs.readFileSync(f, "utf8");
  let m;
  while ((m = re.exec(content))) namespaces.add(m[1]);
  const re2 = /namespace:\s*["']([a-zA-Z0-9_.]+)["']/g;
  while ((m = re2.exec(content))) namespaces.add(m[1]);
}
console.log(`namespaces found: ${namespaces.size}`);
const bad = [];
for (const ns of namespaces) {
  let node = en;
  let ok = true;
  for (const part of ns.split(".")) {
    if (node && typeof node === "object" && part in node) node = node[part];
    else { ok = false; break; }
  }
  if (!ok || typeof node !== "object") bad.push(`${ns} -> ${ok ? "resolves to a STRING/leaf" : "MISSING"}`);
}
console.log(bad.length ? `INVALID namespaces:\n  ${bad.join("\n  ")}` : "all namespaces resolve to objects");

// also: t("key") with literal dots inside one segment? scan for raw( usage
const rawRe = /\.raw\(\s*["']([^"']+)["']/g;
const raws = new Set();
for (const f of srcFiles) {
  const content = fs.readFileSync(f, "utf8");
  let m;
  while ((m = rawRe.exec(content))) raws.add(m[1]);
}
console.log("t.raw keys:", [...raws].join(", ") || "none");

// ---- (b) overflow hunt ----
const browser = await chromium.launch();
for (const path of ["/en/subjects", "/en/dashboard", "/en/home-check-skip"]) {
  if (path.endsWith("skip")) continue;
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  const info = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const offenders = [];
    for (const el of document.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > vw + 2 || r.left < -2)) {
        offenders.push(
          `${el.tagName}.${String(el.className).slice(0, 60)} left=${Math.round(r.left)} right=${Math.round(r.right)} (vw=${vw})`,
        );
        if (offenders.length >= 8) break;
      }
    }
    const radio = document.querySelector('button[role="radio"][aria-checked="false"]');
    const rr = radio?.getBoundingClientRect();
    return {
      vw,
      scrollW: document.documentElement.scrollWidth,
      offenders,
      radioRect: rr ? `left=${Math.round(rr.left)} right=${Math.round(rr.right)} top=${Math.round(rr.top)}` : "none",
    };
  });
  console.log(`\n=== ${path} ===`, JSON.stringify(info, null, 1));
  await context.close();
}
await browser.close();
