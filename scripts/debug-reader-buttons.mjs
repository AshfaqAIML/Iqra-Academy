// debug-reader-buttons.mjs — dump button texts on the reader page to find the
// current distraction-free toggle labels (M12 test-drift triage)
import { chromium } from "playwright";
import { spawn } from "node:child_process";

const PORT = 3399;
const BASE = `http://localhost:${PORT}`;
const APP = "/home/z/my-project/Dars-e-Nizami-Online-Academy";

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: APP, detached: true, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 6000));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(BASE + "/read/SARF-MZ-CH01-L01", { waitUntil: "networkidle" });
const buttons = await page.locator("button").allInnerTexts();
console.log("BUTTONS:", JSON.stringify(buttons.filter(Boolean), null, 1));
await browser.close();
try { process.kill(-server.pid, "SIGKILL"); } catch {}
