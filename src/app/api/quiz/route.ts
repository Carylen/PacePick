import { randomUUID } from "node:crypto";
import { apiError, apiOk } from "@/lib/api";
import { getSessionUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { quizAnswersSchema, scoreProduct, type Weights } from "@/lib/quiz";
import { limitByIpAndUser, retryAfter } from "@/lib/rate-limit";

const FALLBACK: Weights = { terrain: 0.3, weeklyKm: 0.15, pace: 0.2, pronation: 0.2, budget: 0.15 };

export async function POST(request: Request) {
  const user = await getSessionUser();

  const limit = limitByIpAndUser(request, user?.id ?? null, 5, 60_000);
  if (!limit.ok) return apiError("RATE_LIMITED", "Terlalu banyak percobaan quiz.", retryAfter(limit.resetAt));

  const parsed = quizAnswersSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("VALIDATION", parsed.error.issues[0]?.message ?? "Jawaban tidak valid.");

  const weights = await getWeights();
  const products = await prisma.product.findMany({
    where: { isPublished: true },
    select: { id: true, terrain: true, weightGram: true, supportScore: true, priceReference: true },
  });
  if (products.length === 0) return apiOk({ resultId: randomUUID(), scores: [] });

  // paceRank needs the whole set, so normalize first.
  const weights_ = products.map((p) => p.weightGram);
  const lightest = Math.min(...weights_);
  const span = Math.max(1, Math.max(...weights_) - lightest);

  const scores = products
    .map((product) => ({
      productId: product.id,
      score: scoreProduct(
        {
          terrain: product.terrain,
          supportScore: product.supportScore,
          priceReference: product.priceReference,
          paceRank: 1 - (product.weightGram - lightest) / span,
        },
        parsed.data,
        weights.rules,
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  const publicId = randomUUID().replaceAll("-", "");
  await prisma.quizResult.create({
    data: { publicId, userId: user?.id ?? null, weightsId: weights.id, answers: parsed.data, scores: { create: scores } },
  });

  return apiOk({ resultId: publicId, scores });
}

// Reuse the active weight row, creating it once if the table is still empty.
async function getWeights() {
  const active = await prisma.quizWeights.findFirst({ where: { isActive: true } });
  if (active) return { id: active.id, rules: active.weights as Weights };

  const created = await prisma.quizWeights.create({
    data: { version: 1, weights: FALLBACK, isActive: true },
  });
  return { id: created.id, rules: FALLBACK };
}
