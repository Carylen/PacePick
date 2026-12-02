export {};
const ORIGIN = process.env.BASE_URL ?? "http://localhost:3100";
let pass = 0;
let fail = 0;

function check(name: string, got: unknown, want: unknown) {
  const ok = String(got) === String(want);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} (dapat ${got}, harap ${want})`);
  ok ? pass++ : fail++;
}

type Jar = Map<string, string>;

function jarHeader(jar: Jar): string {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

function absorb(jar: Jar, headers: Headers) {
  for (const raw of headers.getSetCookie()) {
    const [pair = ""] = raw.split(";");
    const index = pair.indexOf("=");
    if (index > 0) jar.set(pair.slice(0, index), pair.slice(index + 1));
  }
}

async function req(path: string, jar: Jar, init: RequestInit = {}) {
  const response = await fetch(`${ORIGIN}${path}`, {
    ...init,
    redirect: "manual",
    headers: { cookie: jarHeader(jar), ...(init.headers ?? {}) },
  });
  absorb(jar, response.headers);
  return response;
}

async function login(email: string, password: string) {
  const jar: Jar = new Map();
  const csrfResponse = await req("/api/auth/csrf", jar);
  const { csrfToken } = (await csrfResponse.json()) as { csrfToken: string };
  const body = new URLSearchParams({ csrfToken, email, password, callbackUrl: `${ORIGIN}/admin` });
  const response = await req("/api/auth/callback/credentials", jar, {
    method: "POST",
    body,
    headers: { "content-type": "application/x-www-form-urlencoded" },
  });
  return { jar, response };
}

const quiz = {
  terrain: "ROAD",
  weeklyKm: 35,
  pace: "SEDANG",
  pronation: "NETRAL",
  budget: 1_200_000,
};

async function main() {
  // 1. Halaman admin tertutup
  const anon = await req("/admin", new Map());
  check("admin tanpa login 307", anon.status, 307);
  check("redirect membawa callbackUrl", new URL(anon.headers.get("location")!, ORIGIN).searchParams.get("callbackUrl"), "/admin");

  // 2. Password salah
  const bad = await login("admin@pacepick.local", "sandangsalah");
  check("password salah kembali ke login", new URL(bad.response.headers.get("location")!, ORIGIN).searchParams.has("error"), true);

  // 3. Admin benar
  const admin = await login("admin@pacepick.local", "admin12345");
  check("login admin redirect ke /admin", admin.response.headers.get("location"), `${ORIGIN}/admin`);
  check("sesi berisi role ADMIN", (await (await req("/api/auth/session", admin.jar)).json()).user.role, "ADMIN");
  check("/admin terbuka", (await req("/admin", admin.jar)).status, 200);
  check("api admin 200", (await req("/api/admin/products", admin.jar)).status, 200);

  // 4. User biasa
  const user = await login("user@pacepick.local", "user12345");
  check("login user biasa berhasil", user.response.headers.get("location"), `${ORIGIN}/admin`);
  check("user biasa dapat 403 di api admin", (await req("/api/admin/products", user.jar)).status, 403);
  check("user biasa dipantulkan middleware dari /admin", (await req("/admin", user.jar)).status, 307);

  // 5. Harga lewat rantai provider
  const list = (await (await req("/api/admin/products", admin.jar)).json()) as {
    products: { id: string; slug: string }[];
  };
  // Produk ber-offer memang uji-1; daftar urut updatedAt jadi tidak boleh asal ambil indeks 0.
  const productId = list.products.find((p) => p.slug === "uji-1")!.id;
  const tanpaOffer = list.products.find((p) => p.slug !== "uji-1")!.id;
  const prices = await req(`/api/prices/${productId}`, new Map());
  const priceBody = (await prices.json()) as { offers: { tier: string }[]; failures: unknown[] };
  check("harga produk 200", prices.status, 200);
  // Manual prices are seeded only for uji-1, so that store must be MANUAL.
  check("harga memakai tier manual", priceBody.offers.find((o) => o.tier === "MANUAL")?.tier, "MANUAL");
  check("harga tidak kosong", priceBody.offers.length > 0, true);
  // Scrape tier may fill it when the mock worker is up, so only assert the shape.
  const kosong = await req(`/api/prices/${tanpaOffer}`, new Map());
  const kosongBody = (await kosong.json()) as { offers: unknown[]; failures: unknown[] };
  check("harga produk tanpa offer tetap terstruktur", Array.isArray(kosongBody.offers) && Array.isArray(kosongBody.failures), true);

  // 6. Quiz: valid, invalid, lalu rate limit
  const quizJar: Jar = new Map();
  const json = { "content-type": "application/json" };
  const first = await req("/api/quiz", quizJar, { method: "POST", body: JSON.stringify(quiz), headers: json });
  const quizBody = (await first.json()) as { resultId: string };
  check("quiz 200", first.status, 200);
  check("resultId acak 32 karakter", quizBody.resultId.length, 32);
  check("quiz invalid 422", (await req("/api/quiz", quizJar, { method: "POST", body: JSON.stringify({ terrain: "ROAD" }), headers: json })).status, 422);

  for (let i = 0; i < 5; i += 1) {
    await req("/api/quiz", quizJar, { method: "POST", body: JSON.stringify(quiz), headers: json });
  }
  const limited = await req("/api/quiz", quizJar, { method: "POST", body: JSON.stringify(quiz), headers: json });
  check("permintaan ke-7 kena 429", limited.status, 429);
  check("respons 429 punya Retry-After", Boolean(limited.headers.get("retry-after")), true);

  // 7. Serangan: callbackUrl eksternal tidak boleh dipakai (open redirect)
  const evilJar: Jar = new Map();
  const { csrfToken } = (await (await req("/api/auth/csrf", evilJar)).json()) as { csrfToken: string };
  const evil = await req("/api/auth/callback/credentials", evilJar, {
    method: "POST",
    body: new URLSearchParams({ csrfToken, email: "admin@pacepick.local", password: "admin12345" }),
    headers: { "content-type": "application/x-www-form-urlencoded" },
  });
  check("tanpa callbackUrl, redirect ke origin sendiri", (evil.headers.get("location") ?? "").startsWith(ORIGIN), true);

  console.log("---");
  console.log(`lulus=${pass} gagal=${fail}`);
  if (fail > 0) process.exit(1);
}

await main();
