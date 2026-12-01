import { randomUUID } from "node:crypto";
import { apiError, apiOk } from "@/lib/api";
import { getSessionUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { quizAnswersSchema, scoreProduct, type QuizWeightsRule } from "@/lib/quiz";
import { limitByIpAndUser, rateLimitHeaders } from "@/lib/rate-limit";

const FALLBACK_WEIGHTS: QuizWeightsRule = {
  terrain: 0.3,
  weeklyKm: 0.15,
  pace: 0.2,
  pronation: 0.2,
  budget: 0.15,
};

export async function POST(request: Request) {
  const user = await getSessionUser();

  // 5 permintaan/menit per IP.
  const limit = limitByIpAndUser(request, user?.id ?? null, 5, 60_000);
  if (!limit.ok) {
    return apiError("RATE_LIMITED", "Terlalu banyak percobaan quiz, coba lagi sebentar.", rateLimitHeaders(limit.resetAt));
  }

  const body = await request.json().catch(() => null);
  const parsed = quizAnswersSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION", parsed.error.issues[0]?.message ?? "Jawaban tidak valid.");
  }
  const answers = parsed.data;

  const active = await prisma.quizWeights.findFirst({ where: { isActive: true } });
  const weights = active ? (active.weights as QuizWeightsRule) : FALLBACK_WEIGHTS;

  const products = await prisma.product.findMany({
    where: { isPublished: true },
    select: {
      id: true,
      terrain: true,
      weightGram: true,
      cushionScore: true,
      supportScore: true,
      priceReference: true,
    },
  });
  if (products.length === 0) {
    return apiOk({ resultId: randomUUID(), scores: [] });
  }

  const heaviest = Math.max(...products.map((product) => product.weightGram));
  const lightest = Math.min(...products.map((product) => product.weightGram));
  const span = Math.max(1, heaviest - lightest);

  const scored = products
    .map((product) => ({
      productId: product.id,
      score: scoreProduct(
        {
          terrain: product.terrain,
          weightGram: product.weightGram,
          cushionScore: product.cushionScore,
          supportScore: product.supportScore,
          priceReference: product.priceReference,
          paceRank: 1 - (product.weightGram - lightest) / span,
        },
        answers,
        weights,
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  // publicId acak — id hasil tidak boleh bisa ditebak.
  const publicId = randomUUID().replaceAll("-", "");

  if (!active) {
    // Rumus fallback perlu punya baris supaya hasil lama bisa dijelaskan.
    await prisma.quizWeights.create({
      data: { version: 1, weights: FALLBACK_WEIGHTS, isActive: true },
    });
  }

  const weightsId =
    active?.id ?? (await prisma.quizWeights.findUniqueOrThrow({ where: { version: 1 } })).id;

  await prisma.quizResult.create({
    data: {
      publicId,
      userId: user?.id ?? null,
      weightsId,
      answers,
      scores: { create: scored },
    },
  });

  return apiOk({ resultId: publicId, scores: scored });
}
