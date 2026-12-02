export {};
// End to end against the real worker: app -> resolver -> browser -> local shop page.
import { PrismaClient } from "@prisma/client";
import { collect } from "../src/lib/prices/resolver";

// Shop pages are served by a separate process on 4031; the worker opens them.
const SHOP = "http://127.0.0.1:4031";

const prisma = new PrismaClient();
await prisma.store.deleteMany({ where: { slug: { in: ["shopee", "lazada"] } } });
await prisma.offer.deleteMany({ where: { productId: (await prisma.product.findFirstOrThrow({ where: { slug: "uji-1" } })).id } });
const product = await prisma.product.findFirstOrThrow({ where: { slug: "uji-2" } });

await prisma.store.createMany({
  data: [
    // baseUrl is the page the worker opens, not the worker itself.
    { slug: "shopee", name: "Shopee", baseUrl: `${SHOP}/produk`, scrapeToken: "tok-shopee-uji" },
    { slug: "lazada", name: "Lazada", baseUrl: `${SHOP}/produk`, scrapeToken: "tok-lazada-uji" },
  ],
  skipDuplicates: true,
});

// The worker fetches the URL the app hands it, so point stores at the local shop port.
const run = async (label: string) => {
  const t = Date.now();
  const quotes = await collect(product.id, 7000);
  console.log(label, JSON.stringify(quotes.map((q) => [q.storeName, q.price, q.tier])), Date.now() - t, "ms");
};

// product id is passed straight through; the local shop ignores it.
await run("dua toko");

await prisma.store.update({ where: { slug: "lazada" }, data: { scrapeToken: "salah" } });
await run("token salah");

// Leave the DB as the smoke suite expects it.
await prisma.store.update({ where: { slug: "lazada" }, data: { scrapeToken: "tok-lazada-uji" } });
await prisma.offer.deleteMany({});
await prisma.offer.create({ data: { productId: (await prisma.product.findFirstOrThrow({ where: { slug: "uji-1" } })).id, storeId: (await prisma.store.findFirstOrThrow()).id, url: "https://contoh.invalid/sepatu", price: 1399000 } });

await prisma.$disconnect();

