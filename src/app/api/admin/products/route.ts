import { apiError, apiOk } from "@/lib/api";
import { isApiError, requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const productSchema = z.object({
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  name: z.string().min(3),
  description: z.string().min(10),
  brandId: z.string().min(1),
  terrain: z.array(z.enum(["ROAD", "TRAIL", "TRACK", "MIXED"])).min(1),
  dropMm: z.number().int().min(0).max(20),
  cushionScore: z.number().int().min(0).max(10),
  weightGram: z.number().int().min(80).max(600),
  supportScore: z.number().int().min(0).max(10),
  priceReference: z.number().int().min(0),
  isPublished: z.boolean().default(false),
});

export async function GET() {
  const admin = await requireAdmin();
  if (isApiError(admin)) return admin;

  const products = await prisma.product.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: { brand: true },
  });
  return apiOk({ products });
}

export async function POST(request: Request) {
  // requireAdmin wajib di sini — middleware saja tidak cukup.
  const admin = await requireAdmin();
  if (isApiError(admin)) return admin;

  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return apiError("VALIDATION", parsed.error.issues[0]?.message ?? "Data produk tidak valid.");
  }

  const slugTaken = await prisma.product.findUnique({ where: { slug: parsed.data.slug } });
  if (slugTaken) return apiError("VALIDATION", "Slug sudah dipakai.");

  const product = await prisma.product.create({ data: parsed.data });
  return apiOk({ product }, { status: 201 });
}
