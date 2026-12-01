import { apiError, apiOk } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { resolvePrices, manualSource } from "@/lib/prices/resolver";

type Params = { params: Promise<{ productId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { productId: id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true, isPublished: true },
  });
  if (!product || !product.isPublished) {
    return apiError("NOT_FOUND", "Produk tidak ditemukan.");
  }

  // Selalu mengembalikan sesuatu: rantai gagal pun tetap 200 dengan daftar kosong.
  const result = await resolvePrices(product.id, [manualSource]);

  return apiOk({
    productId: product.id,
    tier: result.tier,
    offers: result.quotes,
    failures: result.failures,
  });
}
