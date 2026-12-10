// debug-header-overflow.mjs — measure header children widths at 360px to
// drive the language-switcher overflow fix (M12 Part 2 defect)
import { chromium } from "playwright";
import { spawn } from "node:child_process";

const PORT = 3399;
const BASE = `http://localhost:${PORT}`;
const APP = "/home/z/my-project/Dars-e-Nizami-Online-Academy";

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: APP, detached: true, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 6000));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
await page.goto(BASE + "/", { waitUntil: "networkidle" });
const m = await page.evaluate(() => {
  const header = document.querySelector(".site-header") ?? document.querySelector("header");
  const kids = [];
  const walk = (el) => {
    for (const c of el.children) {
      const r = c.getBoundingClientRect();
      kids.push(`${c.tagName}.${String(c.className).split(" ").slice(0, 3).join(".")}: right=${Math.round(r.right)} w=${Math.round(r.width)}`);
    }
  };
  walk(header);
  const overflowing = [...document.querySelectorAll(".site-header *, header *")].filter((e) => e.children.length === 0 && (e.getBoundingClientRect().right > 360.5 || e.getBoundingClientRect().left < -0.5)).slice(0, 6).map((e) => `${e.tagName}.${String(e.className).split(" ").slice(0, 3).join(".")}`);
  return { docW: document.documentElement.scrollWidth, headerKids: kids, overflowing };
});
console.log(JSON.stringify(m, null, 1));
await browser.close();
try { process.kill(-server.pid, "SIGKILL"); } catch {}
