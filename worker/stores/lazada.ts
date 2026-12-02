import { OUT_OF_STOCK, parseRupiah, waitForPrice, type StoreScraper } from "./contract.js";

// Lazada renders results after hydration, so a price is awaited, never slept for.
export const lazada: StoreScraper = {
  slug: "lazada",
  async scrape(page, url) {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await waitForPrice(page, 8000);

    const body = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    return {
      blocked: false,
      price: parseRupiah(body),
      inStock: !OUT_OF_STOCK.test(body),
      url: page.url(),
    };
  },
};
