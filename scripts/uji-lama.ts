export {};
import { prisma } from "../src/lib/prisma";
import { collect } from "../src/lib/prices/resolver";

const product = await prisma.product.findFirstOrThrow({ where: { slug: "uji-1" } });
const t0 = Date.now();
const quotes = await collect(product.id, 7500);
console.log(JSON.stringify({ collectMs: Date.now() - t0, quotes: quotes.length, stores: await prisma.store.count() }));
const stores = await prisma.store.findMany({ select: { slug: true, scrapeToken: true, isActive: true } });
console.log(JSON.stringify(stores));

