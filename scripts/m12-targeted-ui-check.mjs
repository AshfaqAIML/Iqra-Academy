// m12-targeted-ui-check.mjs — targeted re-verification of the M12 UI fixes
// (header overflow at mobile, source-validation card) + security headers.
import { chromium } from "playwright";
import { spawn } from "node:child_process";

const PORT = 3399;
const BASE = `http://localhost:${PORT}`;
const APP = "/home/z/my-project/Dars-e-Nizami-Online-Academy";

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: APP, detached: true, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 7000));

let pass = 0, fail = 0;
const check = (name, ok) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}`); ok ? pass++ : fail++; };

const browser = await chromium.launch();

// 1. header overflow at 360/375 on three screens (the 74-failure defect)
for (const url of ["/", "/curricula", "/library/mizan-as-sarf"]) {
  for (const w of [360, 375]) {
    const page = await browser.newPage({ viewport: { width: w, height: 800 } });
    await page.goto(BASE + url, { waitUntil: "networkidle" });
    const bad = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      return [...document.querySelectorAll("body *")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > vw + 1 || r.left < -1);
      }).slice(0, 3).map((e) => e.tagName + "." + String(e.className).split(" ").slice(0, 2).join("."));
    });
    check(`no horizontal overflow ${url} @${w}px`, bad.length === 0);
    await page.close();
  }
}

// 2. programme source-validation card (stray-version fix)
const page = await browser.newPage();
await page.goto(BASE + "/ur/programmes/three-year", { waitUntil: "networkidle" });
const pText = await page.evaluate(() => document.body.innerText);
check("source validation card renders (نصاب کا ماخذ و تصدیق)", pText.includes("نصاب کا ماخذ و تصدیق"));

// 3. security headers on the running production server
const res = await page.request.get(BASE + "/ur");
const h = res.headers();
check("X-Frame-Options / frame-ancestors present", Boolean(h["x-frame-options"] || (h["content-security-policy"] ?? "").includes("frame-ancestors")));
check("X-Content-Type-Options: nosniff", h["x-content-type-options"] === "nosniff");
check("Referrer-Policy present", Boolean(h["referrer-policy"]));
check("robots.txt has locale-wildcard admin disallow", (await (await page.request.get(BASE + "/robots.txt")).text()).includes("Disallow: /*/admin"));

await browser.close();
try { process.kill(-server.pid, "SIGKILL"); } catch {}
console.log(`\n${pass}/${pass + fail} targeted checks passed`);
