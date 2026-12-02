export {};
// Exercises the scrape tier against the mock worker.
import { PrismaClient } from "@prisma/client";
import { collect } from "../src/lib/prices/resolver";

const prisma = new PrismaClient();
const BASE = "http://127.0.0.1:4010";

const reset = async () => {
  await prisma.store.deleteMany();
  await prisma.store.create({
    data: { slug: "shopee", name: "Shopee", baseUrl: BASE, scrapeToken: "tok-shopee-uji" },
  });
  await prisma.store.create({
    data: { slug: "lazada", name: "Lazada", baseUrl: BASE, scrapeToken: "tok-lazada-uji" },
  });
  await prisma.store.create({
    data: { slug: "tanpa-token", name: "Manual Saja", baseUrl: BASE, scrapeToken: null },
  });
};

const product = await prisma.product.findFirstOrThrow({ where: { slug: "uji-1" } });

await reset();
const ok = await collect(product.id, 3000);
console.log("dua toko:", ok.map((q) => `${q.storeName}=${q.price}/${q.tier}`).join(", "));

await prisma.store.update({ where: { slug: "lazada" }, data: { scrapeToken: "token-salah" } });
const badToken = await collect(product.id, 3000);
console.log("token salah:", badToken.map((q) => q.storeName).join(", "), "(lazada harus hilang)");

await prisma.offer.create({
  data: {
    productId: product.id,
    storeId: (await prisma.store.findUniqueOrThrow({ where: { slug: "shopee" } })).id,
    url: "https://contoh.invalid/manual",
    price: 1_500_000,
    tier: "MANUAL",
  },
});
const withManual = await collect(product.id, 3000);
console.log("manual diutamakan:", withManual.map((q) => `${q.storeName}/${q.tier}`).join(", "));

await prisma.offer.deleteMany();
await prisma.store.deleteMany({ where: { slug: "tanpa-token" } });
console.log("toko tanpa token tidak dianggap error:", withManual.length > 0);
await prisma.$disconnect();
