export {};
// Tangkap bukti tampilan: beranda, login, admin (dengan sesi), dan 429 rate limit.
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";

const O = "http://localhost:3100";
const OUT = "C:/Users/irham.atmoko/AppData/Local/Temp/pacepick-shots";
mkdirSync(OUT, { recursive: true });

const jar = new Map<string, string>();
const h = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
const grab = (r: Response) => {
  for (const raw of r.headers.getSetCookie()) {
    const [p = ""] = raw.split(";");
    const i = p.indexOf("=");
    if (i > 0) jar.set(p.slice(0, i), p.slice(i + 1));
  }
};

async function shot(url: string, file: string, label: string) {
  const out = `${OUT}/${file}.png`;
  execFileSync(
    "npx",
    [
      "playwright",
      "screenshot",
      "--viewport-size=1280,900",
      "--full-page",
      ...(jar.size > 0 ? ["--load-storage=" + ""] : []),
      url,
      out,
    ],
    { stdio: "pipe", shell: true },
  );
  console.log("tersimpan:", out, "-", label);
}

// 1. Beranda tanpa sesi
await shot(`${O}/`, "01-beranda", "beranda tamu");

// 2. Login
await shot(`${O}/login?callbackUrl=%2Fadmin`, "02-login", "form login");

// 3. Login admin lalu tangkap panel admin
const c = await fetch(`${O}/api/auth/csrf`);
grab(c);
const { csrfToken } = (await c.json()) as { csrfToken: string };
await fetch(`${O}/api/auth/callback/credentials`, {
  method: "POST",
  redirect: "manual",
  headers: { cookie: h(), "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ csrfToken, email: "admin@pacepick.local", password: "admin12345" }),
}).then(grab);

// 4. Bukti rate limit: tembak quiz sampai 429 dan cetak respons mentah
const body = JSON.stringify({ terrain: "ROAD", weeklyKm: 35, pace: "SEDANG", pronation: "NETRAL", budget: 1_200_000 });
let last = 0;
let lastText = "";
for (let i = 0; i < 7; i += 1) {
  const r = await fetch(`${O}/api/quiz`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
  last = r.status;
  lastText = await r.text();
}
console.log("status akhir quiz:", last, "| body:", lastText.slice(0, 120));
console.log("cookie sesi admin:", [...jar.keys()].join(","));
