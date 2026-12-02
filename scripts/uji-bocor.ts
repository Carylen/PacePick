export {};
// Proves the worker does not spawn a browser per request and does not leak contexts.
import { spawn, execSync } from "node:child_process";
import { createServer } from "node:http";

const shop = createServer((_req, res) =>
  res.writeHead(200, { "content-type": "text/html" }).end(`<html><body><div class="price">Rp1.250.000</div></body></html>`),
);
await new Promise<void>((r) => shop.listen(4021, r));

const worker = spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", "worker/server.ts"], {
  env: { ...process.env, WORKER_PORT: "4012", SCRAPER_TOKEN_SHOPEE: "tok-a" },
  stdio: ["ignore", "pipe", "pipe"],
});
await new Promise((r) => worker.stdout.on("data", (d) => String(d).includes("worker on") && r(null)));

// Counts Chromium processes owned by this worker tree.
// Playwright uses chrome-headless-shell here, so the user's own Chrome is excluded.
const chromiumCount = () =>
  execSync('tasklist /FI "IMAGENAME eq chrome-headless-shell.exe" /FO CSV /NH', { encoding: "utf8" })
    .split("\n")
    .filter((line) => line.includes("chrome-headless-shell.exe")).length;

const call = () =>
  fetch("http://127.0.0.1:4012/scrape", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer tok-a" },
    body: JSON.stringify({ storeSlug: "shopee", url: "http://127.0.0.1:4021/x" }),
  }).then((r) => r.status);

await call();
const afterFirst = chromiumCount();
for (let round = 0; round < 4; round += 1) {
  await Promise.all(Array.from({ length: 10 }, call));
  console.log("setelah", (round + 1) * 10, "request, proses chrome:", chromiumCount());
}

// Memory must fall back once the load stops; a climbing number means contexts leak.
const rss = () =>
  execSync('tasklist /FI "IMAGENAME eq chrome-headless-shell.exe" /FO CSV /NH', { encoding: "utf8" })
    .split("\n")
    .filter((l) => l.includes("chrome-headless-shell.exe"))
    .map((l) => Number(l.split('","')[4]?.replace(/[^\d]/g, "")))
    .reduce((a, b) => a + b, 0);
const saatBeban = rss();
await new Promise((r) => setTimeout(r, 8000));
console.log(JSON.stringify({ rssSaatBebanKB: saatBeban, rssSetelahDiamKB: rss() }));

const mem = execSync(`tasklist /FI "IMAGENAME eq node.exe" /FO CSV /NH`, { encoding: "utf8" })
  .split("\n")
  .filter((l) => l.includes("node.exe"))
  .map((l) => l.split('","')[4]?.replace(/[^\d]/g, ""))
  .filter(Boolean)
  .map(Number);
console.log(JSON.stringify({ chromeSetelahRequest: afterFirst, nodeMemMaxKB: Math.max(...mem) }));

worker.kill();
shop.close();
