// debug-book-overflow.mjs — find the overflowing element on /library/mizan-as-sarf @360px
import { chromium } from "playwright";
import { spawn } from "node:child_process";

const PORT = 3399;
const BASE = `http://localhost:${PORT}`;
const APP = "/home/z/my-project/Dars-e-Nizami-Online-Academy";

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: APP, detached: true, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 7000));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
for (const u of ["/ur/", "/ur/library/mizan-as-sarf"]) {
await page.goto(BASE + u, { waitUntil: "networkidle" });
const bad = await page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const out = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
      // skip elements inside an intended horizontal-scroll container
      let p = el.parentElement, contained = false;
      while (p && p !== document.body) {
        const ox = getComputedStyle(p).overflowX;
        if (ox === "auto" || ox === "scroll" || ox === "overlay") {
          const pr = p.getBoundingClientRect();
          if (pr.right <= vw + 1 && pr.left >= -1) { contained = true; break; }
        }
        p = p.parentElement;
      }
      if (!contained) out.push(`${el.tagName}.${String(el.className).split(" ").slice(0, 4).join(".")} right=${Math.round(r.right)} left=${Math.round(r.left)} text=${(el.textContent ?? "").slice(0, 30)}`);
      if (out.length > 6) break;
    }
  }
  return { docW: document.documentElement.scrollWidth, out };
});
const headerInfo = await page.evaluate(() => {
    const hdr = document.querySelector("header");
    const brand = hdr?.querySelector('a[href="/"], a[href="/ur"]');
    const kids = hdr ? [...hdr.firstElementChild.children].map((c) => `${c.tagName}:w=${Math.round(c.getBoundingClientRect().width)} right=${Math.round(c.getBoundingClientRect().right)}`) : [];
    return kids;
  });
  console.log(u, "→", JSON.stringify(bad.out.slice(0, 1)), "header:", JSON.stringify(headerInfo));
}
await browser.close();
try { process.kill(-server.pid, "SIGKILL"); } catch {}
