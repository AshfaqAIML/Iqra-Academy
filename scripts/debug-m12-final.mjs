// debug-m12-final.mjs — dump the actual current UI state for the remaining
// M12 test-drift fixes: redirect locations, robots, home featured lesson,
// programme page labels, admin lessons rows, header overflow at 360px.
import { chromium } from "playwright";
import { spawn } from "node:child_process";

const PORT = 3399;
const BASE = `http://localhost:${PORT}`;
const APP = "/home/z/my-project/Dars-e-Nizami-Online-Academy";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: APP, detached: true, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 7000));

const browser = await chromium.launch();
const page = await browser.newPage();

// 1. redirect locations
const anon = await page.request.get(BASE + "/admin", { maxRedirects: 0 });
console.log("1. /admin redirect:", anon.status(), "→", anon.headers()["location"]);
const legacy = await page.request.get(BASE + "/read/mizan-as-sarf-01", { maxRedirects: 0 });
console.log("1. legacy read redirect:", legacy.status(), "→", legacy.headers()["location"]);

// 2. robots.txt
const robots = await (await page.request.get(BASE + "/robots.txt")).text();
console.log("2. robots.txt:\n" + robots.split("\n").slice(0, 12).join("\n"));

// 3. homepage: hero title + featured lesson
await page.goto(BASE + "/", { waitUntil: "networkidle" });
const home = await page.evaluate(() => document.body.innerText);
console.log("3. has old title:", home.includes("درسِ نظامی آن لائن اکیڈمی"), "| has L01 title:", home.includes("تعریفِ علمِ صرف اور تصریف کا تعارف"));
const h1 = await page.locator("h1").first().innerText().catch(() => "(none)");
console.log("3. home h1:", h1, "| featured sample:", home.slice(home.indexOf("میزان") > 0 ? home.indexOf("میزان") : 0, (home.indexOf("میزان") > 0 ? home.indexOf("میزان") : 0) + 60).replace(/\n/g, " | "));

// 4. programme page labels
await page.goto(BASE + "/programmes/three-year", { waitUntil: "networkidle" });
const pText = await page.evaluate(() => document.body.innerText);
for (const t of ["شرائطِ داخلہ", "مطالعے کی گہرائی", "تکمیلی تقاضے", "نصاب کا ماخذ و تصدیق", "داخلہ", "گہرائی", "تکمیل"]) {
  console.log("4. programme label", t, "→", pText.includes(t));
}

// 5. admin lessons rows (login first)
const login = await page.request.post(BASE + "/api/auth/login", { data: ADMIN });
console.log("5. login:", login.status());
await page.goto(BASE + "/admin/lessons", { waitUntil: "networkidle" });
const rows = await page.locator("main a, main tr").allInnerTexts();
console.log("5. admin lessons rows sample:", JSON.stringify(rows.slice(0, 6)));

await browser.close();
try { process.kill(-server.pid, "SIGKILL"); } catch {}
