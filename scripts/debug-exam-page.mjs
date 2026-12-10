// debug-exam-page.mjs — dump the exam page state (M12 test-drift triage)
import { chromium } from "playwright";
import { spawn } from "node:child_process";

const PORT = 3399;
const BASE = `http://localhost:${PORT}`;
const APP = "/home/z/my-project/Dars-e-Nizami-Online-Academy";
const ADMIN = { email: "dev-admin@dars-e-nizami.local", password: "DevAdmin-2026" };

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: APP, detached: true, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 6000));

const browser = await chromium.launch();
const page = await browser.newPage();
// anonymous first
await page.goto(BASE + "/exam/mizan-as-sarf-01", { waitUntil: "networkidle" });
console.log("ANON title:", await page.title());
console.log("ANON body head:", (await page.locator("main").innerText().catch(() => "(no main)")).slice(0, 300));
// then logged in
const login = await page.request.post(BASE + "/api/auth/login", { data: ADMIN });
console.log("login:", login.status());
await page.goto(BASE + "/exam/mizan-as-sarf-01", { waitUntil: "networkidle" });
console.log("AUTH body head:", (await page.locator("main").innerText().catch(() => "(no main)")).slice(0, 400));
console.log("AUTH buttons:", JSON.stringify((await page.locator("button").allInnerTexts()).filter(Boolean).slice(0, 14)));
const startBtn = page.locator("button:has-text('امتحان شروع کیجیے')");
if (await startBtn.count() > 0) { await startBtn.click(); await page.waitForTimeout(600); }
else { await page.locator("button:has-text('کوشش جاری رکھیے')").click(); await page.waitForTimeout(600); console.log("(resumed existing attempt)"); }
console.log("Q1 body:", (await page.locator("main").innerText().catch(() => "")).slice(0, 400));
console.log("Q1 buttons:", JSON.stringify((await page.locator("button").allInnerTexts()).filter(Boolean).slice(0, 16)));
await browser.close();
try { process.kill(-server.pid, "SIGKILL"); } catch {}
