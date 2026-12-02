import { PrismaClient } from "@prisma/client";

// Reuse one client across HMR reloads in dev.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; __prismaConnected?: Promise<void> };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ log: [] });

// Connect eagerly: a lazy first query costs ~2s on Windows and eats the price budget.
if (!globalForPrisma.__prismaConnected) {
  globalForPrisma.__prismaConnected = prisma.$connect().catch(() => undefined);
}

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
