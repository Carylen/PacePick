export {};
// Login errors must follow the UI language, not the server language.
import { chromium } from "playwright";

const O = "http://localhost:3100";
const browser = await chromium.launch();

const read = async (lang: string) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`${O}/login`, { waitUntil: "networkidle" });
  await page.locator("input[name=email]").fill("admin@pacepick.local");
  await page.locator("input[name=password]").fill("salahbanget");
  await page.locator("button[type=submit]").click();
  await page.locator("p.text-danger").filter({ hasText: /\S/ }).waitFor({ timeout: 15000 });
  const text = await page.locator("p.text-danger").last().innerText();
  await ctx.close();
  return text;
};

const id = await read("id");

const ctx = await browser.newContext();
const page = await ctx.newPage();
await page.goto(`${O}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Switch to English" }).click();
await page.waitForTimeout(1200);
await page.locator("input[name=email]").fill("admin@pacepick.local");
await page.locator("input[name=password]").fill("salahbanget");
await page.locator("button[type=submit]").click();
await page.locator("p.text-danger").filter({ hasText: /\S/ }).waitFor({ timeout: 15000 });
const en = await page.locator("p.text-danger").innerText();

console.log(JSON.stringify({ id, en }));
await browser.close();
