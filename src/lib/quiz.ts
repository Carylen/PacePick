import { z } from "zod";

export const quizAnswersSchema = z.object({
  terrain: z.enum(["ROAD", "TRAIL", "TRACK", "MIXED"]),
  weeklyKm: z.number().int().min(0).max(300),
  pace: z.enum(["SANTAI", "SEDANG", "CEPAT"]),
  pronation: z.enum(["NETRAL", "OVER", "UNDER"]),
  budget: z.number().int().min(0),
});

export type QuizAnswers = z.infer<typeof quizAnswersSchema>;

export const auditSchema = z.object({
  terrain: z.number().min(0).max(1),
  weeklyKm: z.number().min(0).max(1),
  pace: z.number().min(0).max(1),
  pronation: z.number().min(0).max(1),
  budget: z.number().min(0).max(1),
});

export type QuizWeightsRule = z.infer<typeof auditSchema>;

type ProductFacts = {
  terrain: string[];
  weightGram: number;
  cushionScore: number;
  supportScore: number;
  priceReference: number;
  /** 0-1 hasil normalisasi ritme semua produk; 1 = paling cepat. */
  paceRank: number;
};

const PACE_BY_FACT: Record<QuizAnswers["pace"], "light" | "cushion"> = {
  SANTAI: "cushion",
  SEDANG: "light",
  CEPAT: "light",
};

const PRONATION_NEED: Record<QuizAnswers["pronation"], "support" | "neutral"> = {
  NETRAL: "neutral",
  OVER: "support",
  UNDER: "neutral",
};

/**
 * Skor 0-100. Bobot datang dari DB (QuizWeights) sehingga rumus bisa diubah
 * tanpa deploy, dan tiap hasil menyimpan weightsId supaya tetap bisa dijelaskan.
 */
export function scoreProduct(
  product: ProductFacts,
  answers: QuizAnswers,
  weights: QuizWeightsRule,
): number {
  const terrain = product.terrain.includes(answers.terrain) ? 1 : 0;

  // Selisih jarak mingguan yang dijawab dengan jarak tipikal produk.
  const weekly = 1 - Math.min(1, Math.abs(answers.weeklyKm - 40) / 60);

  const pace = answerPaceScore(product, answers.pace);
  const pronation = answerPronationScore(product, answers.pronation);
  const budget = product.priceReference <= answers.budget ? 1 : Math.max(0, 1 - (product.priceReference - answers.budget) / Math.max(1, answers.budget));

  const total =
    terrain * weights.terrain +
    weekly * weights.weeklyKm +
    pace * weights.pace +
    pronation * weights.pronation +
    budget * weights.budget;

  const maxWeight = Object.values(weights).reduce((sum, value) => sum + value, 0);
  return Math.round((total / (maxWeight || 1)) * 100);
}

function answerPaceScore(product: ProductFacts, pace: QuizAnswers["pace"]): number {
  const wantsLight = PACE_BY_FACT[pace] === "light";
  return wantsLight ? product.paceRank : 1 - product.paceRank;
}

function answerPronationScore(product: ProductFacts, pronation: QuizAnswers["pronation"]): number {
  const needsSupport = PRONATION_NEED[pronation] === "support";
  const supportRatio = product.supportScore / 10;
  return needsSupport ? supportRatio : 1 - Math.abs(supportRatio - 0.5) * 2;
}
