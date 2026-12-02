// Mock scraper worker for local runs. Implements docs/SCRAPER_CONTRACT.md.
// Run: npx tsx scripts/mock-worker.ts
import { createServer } from "node:http";

const PORT = Number(process.env.MOCK_WORKER_PORT ?? 4010);

// One token per store. A token used for another store must fail with 403.
const TOKENS: Record<string, string> = { shopee: "tok-shopee-uji", lazada: "tok-lazada-uji" };

// Per-store behaviour, so every branch of the contract can be exercised.
type Mode = "ok" | "empty" | "blocked" | "timeout" | "garbage";
const MODES: Record<string, Mode> = {
  shopee: (process.env.MOCK_SHOPEE_MODE as Mode) ?? "ok",
  lazada: (process.env.MOCK_LAZADA_MODE as Mode) ?? "ok",
};

const PRICE: Record<string, number> = { shopee: 1_250_000, lazada: 1_190_000 };

const send = (res: import("node:http").ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

createServer((req, res) => {
  if (req.method !== "POST" || req.url !== "/scrape") return send(res, 404, { error: { code: "NOT_FOUND" } });

  let raw = "";
  req.on("data", (chunk) => (raw += chunk));
  req.on("end", () => {
    const body = JSON.parse(raw || "{}") as { productId?: string; storeSlug?: string; url?: string };
    const slug = body.storeSlug ?? "";
    const expected = TOKENS[slug];
    const given = (req.headers.authorization ?? "").replace("Bearer ", "");

    if (!expected || given !== expected) return send(res, 403, { error: { code: "SCRAPE_BAD_TOKEN", message: "Bad token." } });

    const mode = MODES[slug] ?? "ok";
    if (mode === "blocked") return send(res, 502, { error: { code: "SCRAPE_BLOCKED", message: "Captcha." } });
    // Writes headers then stalls the body, which is what a slow store looks like.
    if (mode === "timeout") {
      res.writeHead(200, { "content-type": "application/json" });
      res.write('{"quote":');
      return;
    }
    if (mode === "garbage") return send(res, 200, { quote: { price: "murah" } });
    if (mode === "empty") return send(res, 200, { quote: null });

    send(res, 200, {
      quote: {
        storeSlug: slug,
        url: body.url ?? `https://contoh.invalid/${slug}`,
        price: PRICE[slug] ?? 1_000_000,
        inStock: true,
        fetchedAt: new Date().toISOString(),
      },
    });
  });
}).listen(PORT, () => console.log(`mock worker on ${PORT}`));
