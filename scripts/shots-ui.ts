export {};
// Tangkap semua halaman: beranda, katalog, quiz (3 langkah), detail harga, admin.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const O = "http://localhost:3100";
const OUT = "C:/Users/irham.atmoko/AppData/Local/Temp/pacepick-shots";
mkdirSync(OUT, { recursive: true });

const csrfRes = await fetch(`${O}/api/auth/csrf`);
const rawCookie = csrfRes.headers.getSetCookie()[0]!.split(";")[0]!;
const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };
const login = await fetch(`${O}/api/auth/callback/credentials`, {
  method: "POST",
  redirect: "manual",
  headers: { cookie: rawCookie, "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ csrfToken, email: "admin@pacepick.local", password: "admin12345" }),
});
const sessionCookie = login.headers
  .getSetCookie()
  .map((raw) => raw.split(";")[0]!)
  .filter((pair) => pair.startsWith("authjs.session-token"));

const browser = await chromium.launch();
const guest = await browser.newContext({ viewport: { width: 1280, height: 900 } });

async function shotPage(context: Awaited<ReturnType<typeof browser.newContext>>, path: string, file: string) {
  const page = await context.newPage();
  const res = await page.goto(`${O}${path}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/${file}.png`, fullPage: true });
  console.log(file, res?.status());
  await page.close();
}

await shotPage(guest, "/", "10-beranda");
await shotPage(guest, "/produk", "11-katalog");
await shotPage(guest, "/produk/uji-1", "12-detail");

// Quiz: pilih jawaban dua langkah supaya progres terlihat
const qpage = await guest.newPage();
await qpage.goto(`${O}/quiz`, { waitUntil: "networkidle" });
await qpage.screenshot({ path: `${OUT}/13-quiz-1.png`, fullPage: true });
await qpage.getByText("Jalan raya / trotoar").click();
await qpage.getByRole("button", { name: "Lanjut" }).click();
await qpage.getByText("20 – 40 km").click();
await qpage.screenshot({ path: `${OUT}/14-quiz-2.png`, fullPage: true });
console.log("quiz langkah", 2);
await qpage.close();

const admin = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await admin.addCookies(
  sessionCookie.map((pair) => {
    const i = pair.indexOf("=");
    return { name: pair.slice(0, i), value: pair.slice(i + 1), domain: "localhost", path: "/" };
  }),
);
await shotPage(admin, "/admin", "15-admin");

await browser.close();
