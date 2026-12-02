import "server-only";
import type { Tier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { PriceQuote, PriceSource } from "@/lib/prices/source";

const TIER_TIMEOUT = 3_000;
const TOTAL_TIMEOUT = 8_000;

const withTimeout = <T>(work: Promise<T>, ms: number, tier: Tier) =>
  Promise.race([
    work,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`timeout at ${tier}`)), ms)),
  ]);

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
      const quotes = await withTimeout(source.fetchPrices(productId), Math.min(TIER_TIMEOUT, left), source.tier);
      if (quotes.length > 0) {
        await logFailures(productId, failures);
        return { quotes, failures };
      }
      failures.push({ tier: source.tier, reason: "no prices" });
    } catch (cause) {
      failures.push({ tier: source.tier, reason: cause instanceof Error ? cause.message : "unknown" });
    }
  }

  await logFailures(productId, failures);
  return { quotes: [] as PriceQuote[], failures };
}

async function logFailures(productId: string, failures: Failure[]) {
  if (failures.length === 0) return;
  await prisma.priceFetchLog.createMany({
    data: failures.map((failure) => ({ productId, tier: failure.tier, ok: false, reason: failure.reason })),
  });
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
