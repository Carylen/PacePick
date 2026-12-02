import { OUT_OF_STOCK, parseRupiah, type StoreScraper } from "./contract.js";

// Lazada ships prices in JSON-LD, which survives markup changes better than CSS classes.
export const lazada: StoreScraper = {
  slug: "lazada",
  async scrape(page, url) {
    await page.goto(url, { waitUntil: "domcontentloaded" });

    const fromJsonLd = await page
      .locator('script[type="application/ld+json"]')
      .allInnerTexts()
      .then((blocks) =>
        blocks
          .map((block) => {
            try {
              const data = JSON.parse(block) as { offers?: { price?: string | number; availability?: string } };
              const price = Number(data.offers?.price);
              return Number.isFinite(price) && price > 0
                ? { price, inStock: !/OutOfStock/i.test(data.offers?.availability ?? "") }
                : null;
            } catch {
              return null;
            }
          })
          .find(Boolean),
      )
      .catch(() => null);

    if (fromJsonLd) return { ...fromJsonLd, url: page.url() };

    const body = await page.locator("body").innerText();
    return { price: parseRupiah(body), inStock: !OUT_OF_STOCK.test(body), url: page.url() };
  },
};
