export {};
// A killed worker must not leave Chromium behind.
import { spawn, execSync } from "node:child_process";
import { createServer } from "node:http";

const shop = createServer((_req, res) => res.writeHead(200, { "content-type": "text/html" }).end("<html><body>Rp1.000.000</body></html>"));
await new Promise<void>((r) => shop.listen(4022, r));

// Playwright launches "chrome-headless-shell" here, so the user's own Chrome is excluded.
const count = () =>
  execSync('tasklist /FI "IMAGENAME eq chrome-headless-shell.exe" /FO CSV /NH', { encoding: "utf8" })
    .split("\n")
    .filter((l) => l.includes("chrome-headless-shell.exe")).length;

const before = count();

// Spawn node directly: with shell:true the pid is cmd.exe and signals never reach Node.
const tsxCli = "node_modules/tsx/dist/cli.mjs";
const worker = spawn(process.execPath, [tsxCli, "worker/server.ts"], {
  env: { ...process.env, WORKER_PORT: "4013", SCRAPER_TOKEN_SHOPEE: "tok-a" },
  stdio: ["ignore", "pipe", "pipe"],
});
await new Promise((r) => worker.stdout.on("data", (d) => String(d).includes("worker on") && r(null)));
worker.stdout.on("data", (d) => String(d).includes("tutup") && console.log("[worker]", String(d).trim()));

await fetch("http://127.0.0.1:4013/scrape", {
  method: "POST",
  headers: { "content-type": "application/json", authorization: "Bearer tok-a" },
  body: JSON.stringify({ storeSlug: "shopee", url: "http://127.0.0.1:4022/x" }),
});

const running = count();
const killed = worker.kill("SIGTERM");
console.log("kill() mengembalikan", killed, "pid", worker.pid);
await new Promise((r) => setTimeout(r, 4000));
const after = count();

console.log(JSON.stringify({ sebelum: before, saatJalan: running, setelahMati: after }));
shop.close();
