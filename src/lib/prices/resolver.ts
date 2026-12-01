import "server-only";
import type { Tier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { PriceQuote, PriceSource } from "@/lib/prices/source";

const TIER_TIMEOUT_MS = 3_000;
const TOTAL_TIMEOUT_MS = 8_000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`timeout ${ms}ms di tier ${label}`)), ms),
    ),
  ]);
}

type ResolveResult = {
  quotes: PriceQuote[];
  tier: Tier | null;
  failures: { tier: Tier; reason: string }[];
};

/**
 * Rantai wajib: MANUAL -> AFFILIATE -> SCRAPE.
 * Tier pertama yang menghasilkan harga dipakai; sisanya tidak dijalankan.
 * Kegagalan dicatat ke price_fetch_log, halaman tidak ikut gagal.
 */
export async function resolvePrices(
  productId: string,
  sources: PriceSource[],
): Promise<ResolveResult> {
  const ordered = [...sources].sort(
    (a, b) => tierRank(a.tier) - tierRank(b.tier),
  );
  const failures: ResolveResult["failures"] = [];
  const deadline = Date.now() + TOTAL_TIMEOUT_MS;

  for (const [index, source] of ordered.entries()) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      failures.push({ tier: source.tier, reason: "anggaran waktu total habis" });
      continue;
    }
    try {
      const quotes = await withTimeout(
        source.fetchPrices(productId),
        Math.min(TIER_TIMEOUT_MS, remaining),
        source.tier,
      );
      if (quotes.length > 0) {
        await logFailures(productId, failures);
        return { quotes, tier: source.tier, failures };
      }
      failures.push({ tier: source.tier, reason: "tidak ada harga" });
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : "gagal tanpa pesan";
      failures.push({ tier: source.tier, reason });
    }
    // Tier terakhir gagal juga tetap dicatat, keluar loop.
    if (index === ordered.length - 1) await logFailures(productId, failures);
  }

  return { quotes: [], tier: null, failures };
}

function tierRank(tier: Tier): number {
  return tier === "MANUAL" ? 0 : tier === "AFFILIATE" ? 1 : 2;
}

async function logFailures(productId: string, failures: ResolveResult["failures"]) {
  if (failures.length === 0) return;
  await prisma.priceFetchLog.createMany({
    data: failures.map((failure) => ({
      productId,
      tier: failure.tier,
      ok: false,
      reason: failure.reason,
    })),
  });
}

/** Tier manual: harga yang sudah diinput admin — selalu tersedia. */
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
      inStock: offer.inStock,
      tier: "MANUAL" as const,
      fetchedAt: offer.fetchedAt,
    }));
  },
};
