export {};
// Exercises the real worker: browser reuse, concurrency cap, and no context leak.
import { spawn } from "node:child_process";
import { createServer } from "node:http";

// Fake product pages on a local port so the test does not need the internet.
const PAGES: Record<string, string> = {
  "/murah": `<div class="price">Rp1.199.000</div><p>Stok tersedia</p>`,
  "/mahal": `<script type="application/ld+json">{"offers":{"price":"1450000","availability":"InStock"}}</script><div class="price">Rp1.450.000</div>`,
  "/habis": `<div class="price">Rp900.000</div><p>Stok habis</p>`,
  "/lambat": `<div class="price">Rp1.000.000</div>`,
};

const shop = createServer((req, res) => {
  const body = PAGES[req.url ?? ""];
  if (!body) return res.writeHead(404).end("no");
  const send = () => res.writeHead(200, { "content-type": "text/html" }).end(`<html><body>${body}</body></html>`);
  // /lambat never finishes, to test the ceiling.
  if (req.url === "/lambat") {
    res.writeHead(200, { "content-type": "text/html" });
    return res.write("<html><body><div class");
  }
  send();
});
await new Promise<void>((r) => shop.listen(4020, r));

const worker = spawn("npx", ["tsx", "worker/server.ts"], {
  env: { ...process.env, WORKER_PORT: "4011", SCRAPER_TOKEN_SHOPEE: "tok-a", SCRAPER_TOKEN_LAZADA: "tok-b" },
  shell: true,
  stdio: ["ignore", "pipe", "pipe"],
});
await new Promise((r) => worker.stdout.on("data", (d) => String(d).includes("worker on") && r(null)));

const call = async (slug: string, token: string, path: string) => {
  const started = Date.now();
  const res = await fetch("http://127.0.0.1:4011/scrape", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ storeSlug: slug, url: `http://127.0.0.1:4020${path}` }),
  });
  return { status: res.status, body: await res.json(), ms: Date.now() - started };
};

console.log("murah:", JSON.stringify(await call("shopee", "tok-a", "/murah")));
console.log("jsonld:", JSON.stringify(await call("lazada", "tok-b", "/mahal")));
console.log("habis:", JSON.stringify(await call("shopee", "tok-a", "/habis")));
console.log("token salah:", JSON.stringify(await call("lazada", "tok-a", "/murah")).slice(0, 60));

// 8 calls at once must all answer despite a cap of 4 contexts.
const burst = await Promise.all(Array.from({ length: 8 }, () => call("shopee", "tok-a", "/murah")));
console.log("burst 8 ok:", burst.filter((b) => b.status === 200).length, "maks ms:", Math.max(...burst.map((b) => b.ms)));

const slow = await call("shopee", "tok-a", "/lambat");
console.log("lambat:", slow.status, JSON.stringify(slow.body).slice(0, 70), slow.ms + "ms");

worker.kill();
shop.close();
