import { createServer, type ServerResponse } from "node:http";
import { closeBrowser, withPage } from "./browser.js";
import { lazada } from "./stores/lazada.js";
import { shopee } from "./stores/shopee.js";
import type { StoreScraper } from "./stores/contract.js";

const PORT = Number(process.env.WORKER_PORT ?? 4010);
const SCRAPERS: Record<string, StoreScraper> = { shopee, lazada };

// Hard ceiling per request. The app gives up after 3s, so a stuck page here would only
// hold a browser context hostage.
const PAGE_TIMEOUT = 12_000;

const withCeiling = <T>(work: Promise<T>) =>
  Promise.race([
    work,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("page timeout")), PAGE_TIMEOUT)),
  ]);

// One token per store: SCRAPER_TOKEN_SHOPEE, SCRAPER_TOKEN_LAZADA.
const tokenFor = (slug: string) => process.env[`SCRAPER_TOKEN_${slug.toUpperCase()}`];

const send = (res: ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

const fail = (res: ServerResponse, status: number, code: string, message: string) =>
  send(res, status, { error: { code, message } });

createServer(async (req, res) => {
  if (req.method !== "POST" || !req.url?.startsWith("/scrape")) return fail(res, 404, "NOT_FOUND", "Unknown route.");

  const body = await new Promise<string>((resolve) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => resolve(raw));
  }).then((raw) => JSON.parse(raw || "{}") as { storeSlug?: string; url?: string }).catch(() => null);

  if (!body?.storeSlug || !body.url) return fail(res, 400, "SCRAPE_BAD_REQUEST", "storeSlug and url are required.");

  // Token is scoped to the store, so a leaked token cannot touch the others.
  const expected = tokenFor(body.storeSlug);
  const given = (req.headers.authorization ?? "").replace("Bearer ", "");
  if (!expected || given !== expected) return fail(res, 403, "SCRAPE_BAD_TOKEN", "Bad or wrong-store token.");

  const scraper = SCRAPERS[body.storeSlug];
  if (!scraper) return fail(res, 400, "SCRAPE_BAD_REQUEST", "Unknown store.");

  try {
    const result = await withCeiling(withPage((page) => scraper.scrape(page, body.url!)));
    if (result.blocked) return fail(res, 502, "SCRAPE_BLOCKED", "Login wall or captcha.");
    if (!result.inStock) return send(res, 200, { quote: null });

    send(res, 200, {
      quote: {
        storeSlug: body.storeSlug,
        url: result.url,
        price: result.price,
        inStock: result.inStock,
        fetchedAt: new Date().toISOString(),
      },
    });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "unknown";
    // Bot walls surface as navigation failures, which is a block, not a timeout.
    const code = /timeout/i.test(message) ? "SCRAPE_TIMEOUT" : "SCRAPE_FAILED";
    fail(res, 502, code, message.slice(0, 200));
  }
}).listen(PORT, () => console.log(`worker on ${PORT}`));

// Shutdown paths must all release Chromium, or orphans pile up across restarts.
let closing = false;
const shutdown = async (code = 0) => {
  if (closing) return;
  closing = true;
  console.log("tutup: menutup browser");
  await closeBrowser();
  console.log("tutup: browser ditutup");
  process.exit(code);
};

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"] as const) process.on(signal, () => void shutdown());
// Windows taskkill and shell wrappers do not always forward a signal.
process.on("exit", () => void closeBrowser());
process.on("uncaughtException", (error) => {
  console.error(error);
  void shutdown(1);
});
