import "server-only";
// Seed uji — membuktikan skema dan rantai harga bekerja nyata, bukan sekadar tipe.
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth.js";

const prisma = new PrismaClient();

async function main() {
  await prisma.priceHistory.deleteMany();
  await prisma.priceFetchLog.deleteMany();
  await prisma.watchlistItem.deleteMany();
  await prisma.wardrobeItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();
  await prisma.quizProductScore.deleteMany();
  await prisma.quizResult.deleteMany();
  await prisma.quizWeights.deleteMany();

  const admin = await prisma.user.create({
    data: {
      email: "admin@pacepick.local",
      passwordHash: hashPassword("admin12345"),
      role: "ADMIN",
    },
  });
  await prisma.user.create({
    data: { email: "user@pacepick.local", passwordHash: hashPassword("user12345") },
  });

  const brand = await prisma.brand.create({ data: { name: "Contoh" } });
  const store = await prisma.store.create({
    data: { slug: "toko-contoh", name: "Toko Contoh", baseUrl: "https://contoh.invalid" },
  });

  const products = [];
  for (const [index, spec] of [
    { name: "Trail Keras", terrain: ["TRAIL" as const], weight: 320, cushion: 6, support: 8, price: 1_450_000 },
    { name: "Road Ringan", terrain: ["ROAD" as const], weight: 210, cushion: 4, support: 4, price: 950_000 },
    { name: "Harian Netral", terrain: ["ROAD" as const, "MIXED" as const], weight: 265, cushion: 7, support: 6, price: 1_100_000 },
  ].entries()) {
    products.push(
      await prisma.product.create({
        data: {
          slug: `uji-${index + 1}`,
          name: spec.name,
          description: `Produk uji ${spec.name}.`,
          brandId: brand.id,
          terrain: spec.terrain,
          dropMm: 8,
          cushionScore: spec.cushion,
          weightGram: spec.weight,
          supportScore: spec.support,
          priceReference: spec.price,
          isPublished: true,
        },
      }),
    );
  }

  // Tier manual saja — dua tier lain belum punya implementasi.
  await prisma.offer.create({
    data: {
      productId: products[0]!.id,
      storeId: store.id,
      url: "https://contoh.invalid/sepatu",
      price: 1_399_000,
      tier: "MANUAL",
    },
  });

  await prisma.quizWeights.create({
    data: {
      version: 1,
      isActive: true,
      weights: { terrain: 0.3, weeklyKm: 0.15, pace: 0.2, pronation: 0.2, budget: 0.15 },
    },
  });

  console.log(JSON.stringify({ admin: admin.email, products: products.length }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
