import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

// Test data only.
const prisma = new PrismaClient();

const PRODUCTS = [
  { name: "Trail Keras", terrain: ["TRAIL"] as const, weight: 320, cushion: 6, support: 8, price: 1_450_000 },
  { name: "Road Ringan", terrain: ["ROAD"] as const, weight: 210, cushion: 4, support: 4, price: 950_000 },
  { name: "Harian Netral", terrain: ["ROAD", "MIXED"] as const, weight: 265, cushion: 7, support: 6, price: 1_100_000 },
];

async function main() {
  await prisma.quizProductScore.deleteMany();
  await prisma.quizResult.deleteMany();
  await prisma.product.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.priceFetchLog.deleteMany();
  await prisma.priceHistory.deleteMany();
  await prisma.watchlistItem.deleteMany();
  await prisma.wardrobeItem.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();
  await prisma.quizWeights.deleteMany();

  const [, admin] = await Promise.all([
    prisma.quizWeights.create({
      data: { version: 1, isActive: true, weights: { terrain: 0.3, weeklyKm: 0.15, pace: 0.2, pronation: 0.2, budget: 0.15 } },
    }),
    prisma.user.create({ data: { email: "admin@pacepick.local", passwordHash: hashPassword("admin12345"), role: "ADMIN" } }),
    prisma.user.create({ data: { email: "user@pacepick.local", passwordHash: hashPassword("user12345") } }),
  ]);

  const brand = await prisma.brand.create({ data: { name: "Contoh" } });
  const store = await prisma.store.create({
    data: { slug: "toko-contoh", name: "Toko Contoh", baseUrl: "https://contoh.invalid" },
  });

  for (const [index, spec] of PRODUCTS.entries()) {
    const product = await prisma.product.create({
      data: {
        slug: `uji-${index + 1}`,
        name: spec.name,
        description: `Produk uji ${spec.name}.`,
        brandId: brand.id,
        terrain: [...spec.terrain],
        dropMm: 8,
        cushionScore: spec.cushion,
        weightGram: spec.weight,
        supportScore: spec.support,
        priceReference: spec.price,
        isPublished: true,
      },
    });

    // Only the manual tier exists so far.
    if (index === 0) {
      await prisma.offer.create({
        data: { productId: product.id, storeId: store.id, url: "https://contoh.invalid/sepatu", price: 1_399_000 },
      });
    }
  }

  console.log(`seeded ${PRODUCTS.length} products, admin ${admin.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
