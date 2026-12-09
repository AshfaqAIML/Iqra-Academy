#!/usr/bin/env node
/**
 * render-mermaid-check.mjs — extract every ```mermaid block from a markdown
 * file and render each with mermaid (Playwright headless Chromium), saving
 * PNGs so they can be verified. Exits non-zero on any render error.
 *
 * Usage: node scripts/render-mermaid-check.mjs README.md
 */
import { readFileSync, mkdirSync } from "node:fs";
import { chromium } from "/home/z/my-project/node_modules/playwright/index.mjs";

const mdPath = process.argv[2] ?? "/home/z/my-project/README.md";
const md = readFileSync(mdPath, "utf8");
const blocks = [...md.matchAll(/```mermaid\n([\s\S]*?)```/g)].map((m) => m[1]);
if (blocks.length === 0) {
  console.error("no mermaid blocks found");
  process.exit(1);
}
console.log(`found ${blocks.length} mermaid blocks in ${mdPath}`);

mkdirSync("/tmp/render", { recursive: true });
const browser = await chromium.launch({
  // sandbox recycles wiped the 1.65 browser build; reuse the installed one
  executablePath:
    "/home/z/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e)));

await page.setContent(
  `<!doctype html><html><head><meta charset="utf-8">
   <style>body{margin:0;background:#fff;font-family:sans-serif}</style></head>
   <body><div id="c"></div></body></html>`,
);
await page.addScriptTag({
  path: "/home/z/my-project/node_modules/mermaid/dist/mermaid.min.js",
});
const hasMermaid = await page.evaluate(() => typeof window.mermaid);
console.log(`mermaid loaded: ${hasMermaid}`, pageErrors);
if (hasMermaid !== "object") process.exit(1);

let failed = 0;
for (let i = 0; i < blocks.length; i++) {
  const code = blocks[i];
  const out = `/tmp/render/mermaid-${i + 1}.png`;
  try {
    const { width, height } = await page.evaluate(async (code) => {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: "default",
        flowchart: { padding: 32, nodeSpacing: 80, rankSpacing: 80 },
      });
      const { svg } = await window.mermaid.render(`g${Date.now()}`, code);
      const c = document.getElementById("c");
      c.innerHTML = svg;
      const r = c.getBoundingClientRect();
      return { width: Math.ceil(r.width), height: Math.ceil(r.height) };
    }, code);
    const el = await page.$("#c");
    await el.screenshot({ path: out });
    console.log(`block ${i + 1}: OK  ${width}x${height}  ->  ${out}`);
  } catch (e) {
    failed++;
    console.error(`block ${i + 1}: RENDER FAILED\n${e.message}`);
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
