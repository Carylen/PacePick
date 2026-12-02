import type { Tier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { PriceQuote, PriceSource } from "@/lib/prices/source";
import { scrapeStore } from "@/lib/prices/worker";

// Store.baseUrl is the page to open, so the worker address is its own setting.
const workerUrl = () => process.env.WORKER_URL ?? "http://127.0.0.1:4010";

const TIER_TIMEOUT = 3_000;
const TOTAL_TIMEOUT = 8_000;

// Rejects after `ms` and aborts the request, so a hung store frees its socket too.
async function withTimeout<T>(run: (signal: AbortSignal) => Promise<T>, ms: number, tier: Tier): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await run(controller.signal);
  } catch (cause) {
    if (controller.signal.aborted) throw new Error(`timeout at ${tier}`);
    throw cause;
  } finally {
    clearTimeout(timer);
  }
}

type Failure = { tier: Tier; reason: string };

/**
 * Chain order is fixed: MANUAL -> AFFILIATE -> SCRAPE.
 * The first tier with prices wins; failures are logged, never thrown.
 */
export async function resolvePrices(productId: string, sources: PriceSource[]) {
  const failures: Failure[] = [];
  const deadline = Date.now() + TOTAL_TIMEOUT;

  for (const source of sources) {
    const left = deadline - Date.now();
    if (left <= 0) break;

    try {
      const quotes = await withTimeout(() => source.fetchPrices(productId), Math.min(TIER_TIMEOUT, left), source.tier);
      if (quotes.length > 0) break;
      failures.push({ tier: source.tier, reason: "no prices" });
    } catch (cause) {
      failures.push({ tier: source.tier, reason: cause instanceof Error ? cause.message : "unknown" });
    }
  }

  // Scraping gets the remaining budget minus a small margin to finish writing logs.
  const left = deadline - Date.now() - 500;
  const quotes = await collect(productId, left);
  if (quotes.length === 0 && failures.length === 0) failures.push({ tier: "MANUAL", reason: "no prices" });
  await logFailures(productId, failures);
  return { quotes, failures };
}

async function logFailures(productId: string, failures: Failure[]) {
  if (failures.length === 0) return;
  await prisma.priceFetchLog.createMany({
    data: failures.map((failure) => ({ productId, tier: failure.tier, ok: false, reason: failure.reason })),
  });
}

// Manual prices are entered by an admin, so scrape only fills stores that are missing.
export async function collect(productId: string, budgetMs: number): Promise<PriceQuote[]> {
  // Warm the pool first, otherwise the very first query can eat the whole budget.
  await prisma.$connect();

  const [manual, stores] = await Promise.all([
    prisma.offer.findMany({ where: { productId, tier: "MANUAL", inStock: true }, include: { store: true } }),
    prisma.store.findMany({ where: { isActive: true, scrapeToken: { not: null } } }),
  ]);

  if (budgetMs <= 0) return manual.map((offer) => ({
    storeId: offer.storeId,
    storeName: offer.store.name,
    url: offer.url,
    price: offer.price,
    tier: "MANUAL" as const,
    fetchedAt: offer.fetchedAt,
  })).sort((a, b) => a.price - b.price);

  const covered = new Set(manual.map((offer) => offer.storeId));
  const targets = stores.filter((store) => !covered.has(store.id));

  // Scraping shares the remaining budget, so every store aborts at the same instant.
  const perStore = Math.max(500, Math.floor(budgetMs));
  const batch = Promise.allSettled(
    targets.map((store) =>
      withTimeout(
        (signal) =>
          scrapeStore({
            baseUrl: workerUrl(),
            token: store.scrapeToken!,
            productId,
            storeSlug: store.slug,
            url: store.baseUrl,
            signal,
          }).then((reply) => (reply ? { store, reply } : null)),
        perStore,
        "SCRAPE",
      ),
    ),
  );

  const settled = await Promise.race([
    batch,
    new Promise<PromiseSettledResult<never>[]>((resolve) => setTimeout(() => resolve([]), perStore)),
  ]);

  const quotes: PriceQuote[] = manual.map((offer) => ({
    storeId: offer.storeId,
    storeName: offer.store.name,
    url: offer.url,
    price: offer.price,
    tier: "MANUAL" as const,
    fetchedAt: offer.fetchedAt,
  }));

  for (const result of settled) {

    if (result.status !== "fulfilled" || !result.value) continue;
    const { store, reply } = result.value;
    quotes.push({
      storeId: store.id,
      storeName: store.name,
      url: reply.url,
      price: reply.price,
      tier: "SCRAPE",
      fetchedAt: new Date(reply.fetchedAt),
    });
  }

  return quotes.sort((a, b) => a.price - b.price);
}

// Manual tier: admin-entered prices, always available.
export const manualSource: PriceSource = {
  tier: "MANUAL",
  async fetchPrices(productId) {
    const offers = await prisma.offer.findMany({
      where: { productId, tier: "MANUAL", inStock: true },
      include: { store: true },
    });
    return offers.map((offer) => ({
      storeId: offer.storeId,
      storeName: offer.store.name,
      url: offer.url,
      price: offer.price,
      tier: "MANUAL" as const,
      fetchedAt: offer.fetchedAt,
    }));
  },
};
