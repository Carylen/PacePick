import { productSchema } from "@/lib/validation";
import { apiError, apiOk } from "@/lib/api";
import { isApiError, requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";



export async function GET() {
  const admin = await requireAdmin();
  if (isApiError(admin)) return admin;

  const products = await prisma.product.findMany({ orderBy: { updatedAt: "desc" }, take: 100, include: { brand: true } });
  return apiOk({ products });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (isApiError(admin)) return admin;

  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("VALIDATION", parsed.error.issues[0]?.message ?? "Invalid payload.");
  if (await prisma.product.findUnique({ where: { slug: parsed.data.slug } })) {
    return apiError("VALIDATION", "Slug already taken.");
  }

  const product = await prisma.product.create({ data: parsed.data });
  return apiOk({ product }, { status: 201 });
}
