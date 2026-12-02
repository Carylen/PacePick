import { apiError, apiOk } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { resolvePrices, manualSource } from "@/lib/prices/resolver";

export async function GET(_request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { isPublished: true } });
  if (!product?.isPublished) return apiError("NOT_FOUND", "Produk tidak ditemukan.");

  // Always answers, even when every tier fails.
  const { quotes, failures } = await resolvePrices(productId, [manualSource]);
  return apiOk({ offers: quotes, failures });
}
