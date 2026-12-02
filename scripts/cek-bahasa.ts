export {};
// Verifies the ID/EN switch end to end.
import { chromium } from "playwright";

const O = "http://localhost:3100";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();

await page.goto(`${O}/`, { waitUntil: "networkidle" });
const before = await page.locator("h1").first().innerText();

await page.getByRole("button", { name: "Switch to English" }).click();
// Wait for the cookie, then let the refresh land.
await page.waitForFunction(() => document.cookie.includes("pacepick_lang=en"), null, { timeout: 5000 }).catch(() => {});
await page.waitForTimeout(1500);

const after = await page.locator("h1").first().innerText();
const htmlLang = await page.locator("html").getAttribute("lang");
const nav = await page.locator("nav a").allInnerTexts();

await page.goto(`${O}/pantauan`, { waitUntil: "networkidle" });
const watchHeading = await page.locator("h1").first().innerText();

console.log(JSON.stringify({ before, after, htmlLang, nav, watchHeading }));

await page.screenshot({ path: "C:/Users/irham.atmoko/AppData/Local/Temp/pacepick-shots/en-beranda.png", fullPage: true });
await page.goto(`${O}/quiz`, { waitUntil: "networkidle" });
await page.screenshot({ path: "C:/Users/irham.atmoko/AppData/Local/Temp/pacepick-shots/en-quiz.png", fullPage: true });
await browser.close();
