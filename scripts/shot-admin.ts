export {};
// Tangkap panel admin memakai sesi login sungguhan (cookie authjs ditanam ke context).
import { chromium } from "playwright";

const O = "http://localhost:3100";
const OUT = "C:/Users/irham.atmoko/AppData/Local/Temp/pacepick-shots";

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
console.log("login status:", login.status, "cookie:", sessionCookie.length);

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addCookies(
  sessionCookie.map((pair) => {
    const index = pair.indexOf("=");
    return { name: pair.slice(0, index), value: pair.slice(index + 1), domain: "localhost", path: "/" };
  }),
);

const page = await context.newPage();
const response = await page.goto(`${O}/admin`, { waitUntil: "networkidle" });
console.log("status /admin:", response?.status());
await page.screenshot({ path: `${OUT}/03-admin.png`, fullPage: true });

// Bukti rate limit dari sisi browser agar kelihatan respons mentahnya
const body = JSON.stringify({ terrain: "ROAD", weeklyKm: 35, pace: "SEDANG", pronation: "NETRAL", budget: 1_200_000 });
let status = 0;
let text = "";
for (let i = 0; i < 7; i += 1) {
  const r = await context.request.post(`${O}/api/quiz`, { data: body, headers: { "content-type": "application/json" } });
  status = r.status();
  text = await r.text();
}
console.log("status quiz terakhir:", status, "body:", text.slice(0, 140));
await browser.close();
