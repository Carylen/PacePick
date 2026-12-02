import { OUT_OF_STOCK, parseRupiah, type StoreScraper } from "./contract.js";

// Shopee often answers with a login or traffic wall. The wall page also shows rupiah, so a
// price alone proves nothing: the wall is checked first, and it settles fast.
const WALL = /belum masuk|masuk untuk melanjutkan|verify\/traffic|verifikasi|tekan untuk melanjutkan/i;

export const shopee: StoreScraper = {
  slug: "shopee",
  async scrape(page, url) {
    await page.goto(url, { waitUntil: "domcontentloaded" });

    // A wall settles in a few hundred ms and shows rupiah too, so the url is checked first.
    if (WALL.test(page.url())) return { blocked: true, price: null, inStock: false, url: page.url() };

    // Wait for wall text OR a price, whichever lands first; neither alone is conclusive.
    await page
      .waitForFunction(
        (source) => new RegExp(source).test(document.body.innerText) || /Rp\s?\d{1,3}(?:\.\d{3})+/.test(document.body.innerText),
        WALL.source,
        { timeout: 5000 },
      )
      .catch(() => {});
    const body = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    const price = parseRupiah(body);
    return { blocked: price === null && WALL.test(body), price, inStock: !OUT_OF_STOCK.test(body), url: page.url() };
  },
};
