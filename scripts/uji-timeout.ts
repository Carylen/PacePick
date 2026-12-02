export {};
// Timeout and quote:null must degrade quietly, never hang the page.
import { PrismaClient } from "@prisma/client";
import { resolvePrices, collect, manualSource } from "../src/lib/prices/resolver";

const prisma = new PrismaClient();
const product = await prisma.product.findFirstOrThrow({ where: { slug: "uji-1" } });

const started = Date.now();
const { quotes, failures } = await resolvePrices(product.id, [manualSource]);
const elapsed = Date.now() - started;

const logs = await prisma.priceFetchLog.findMany({ where: { productId: product.id }, orderBy: { createdAt: "desc" }, take: 3 });
console.log(JSON.stringify({ quotes: quotes.length, elapsed, failures, logged: logs.map((l) => l.reason) }));

// Direct call with a store that always times out, budget must be respected.
await prisma.store.updateMany({ data: { scrapeToken: "tok-shopee-uji" } });
const t2 = Date.now();
await collect(product.id, 1000);
console.log(JSON.stringify({ collectMs: Date.now() - t2 }));
await prisma.$disconnect();
