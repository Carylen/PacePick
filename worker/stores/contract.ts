import type { Page } from "playwright";

export type ScrapeResult = { price: number | null; inStock: boolean; url: string };

export type StoreScraper = {
  slug: string;
  scrape(page: Page, url: string): Promise<ScrapeResult>;
};

/** Extracts the first rupiah amount from text, e.g. "Rp1.399.000" -> 1399000. */
export function parseRupiah(text: string): number | null {
  const match = text.replace(/\s/g, "").match(/(?:Rp)?([\d.]{4,})/i);
  if (!match?.[1]) return null;
  const value = Number.parseInt(match[1].replaceAll(".", ""), 10);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export const OUT_OF_STOCK = /stok habis|sold out/i;
