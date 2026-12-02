import { OUT_OF_STOCK, parseRupiah, type StoreScraper } from "./contract.js";

export const shopee: StoreScraper = {
  slug: "shopee",
  async scrape(page, url) {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    // Prices render late; one short wait beats a long one on a fast page.
    await page.locator("[class*=price], [data-testid*=price]").first().waitFor({ timeout: 4000 }).catch(() => {});

    const body = await page.locator("body").innerText();
    return { price: parseRupiah(body), inStock: !OUT_OF_STOCK.test(body), url: page.url() };
  },
};
