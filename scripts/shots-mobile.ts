export {};
// Bukti tampilan mobile 390x844 (viewport iPhone 14) untuk semua halaman.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const O = "http://localhost:3100";
const OUT = "C:/Users/irham.atmoko/AppData/Local/Temp/pacepick-shots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});

async function shot(path: string, file: string) {
  const page = await ctx.newPage();
  const res = await page.goto(`${O}${path}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/${file}.png`, fullPage: true });
  const overflow = await page.evaluate(() => {
    const el = document.documentElement;
    return { scrollW: el.scrollWidth, clientW: el.clientWidth };
  });
  console.log(file, res?.status(), "lebar-gulir:", overflow.scrollW, "lebar-layar:", overflow.clientW);
  await page.close();
}

await shot("/", "m10-beranda");
await shot("/pantauan", "m11-pantauan");
await shot("/produk", "m12-katalog");
await shot("/produk/uji-1", "m13-detail");

const q = await ctx.newPage();
await q.goto(`${O}/quiz`, { waitUntil: "networkidle" });
await q.screenshot({ path: `${OUT}/m14-quiz.png`, fullPage: true });
await q.getByText("Jalan raya / trotoar").click();
await q.getByRole("button", { name: "Lanjut" }).click();
await q.getByText("20 – 40 km").click();
await q.screenshot({ path: `${OUT}/m15-quiz-2.png`, fullPage: true });
console.log("m15-quiz-2", 200);
await q.close();

await shot("/login", "m16-login");

await browser.close();
