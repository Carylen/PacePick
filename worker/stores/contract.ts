import type { Page } from "playwright";

export type ScrapeResult = { price: number | null; inStock: boolean; url: string; blocked: boolean };

export type StoreScraper = {
  slug: string;
  scrape(page: Page, url: string): Promise<ScrapeResult>;
};

// A price must carry the Rp prefix and a thousands separator, otherwise "10371 items"
// and short ids are mistaken for prices.
export const PRICE_PATTERN = /Rp\s?\d{1,3}(?:\.\d{3})+/;

/** First rupiah amount in the text, e.g. "Rp1.399.000" -> 1399000. */
export function parseRupiah(text: string): number | null {
  const match = text.match(PRICE_PATTERN);
  if (!match) return null;
  const value = Number.parseInt(match[0].replace(/[^\d]/g, ""), 10);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export const OUT_OF_STOCK = /stok habis|sold out/i;

/** Waits until a real price is on the page; results arrive late on these sites. */
export async function waitForPrice(page: Page, timeout: number) {
  const pattern = PRICE_PATTERN.source;
  await page
    .waitForFunction((source) => new RegExp(source).test(document.body.innerText), pattern, { timeout })
    .catch(() => {});
}
