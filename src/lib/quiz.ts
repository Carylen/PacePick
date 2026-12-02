import { z } from "zod";

// Answers arrive as JSON numbers; budget 0 means "no cap".
export const quizAnswersSchema = z.object({
  terrain: z.enum(["ROAD", "TRAIL", "TRACK", "MIXED"]),
  weeklyKm: z.number().int().min(0).max(300),
  pace: z.enum(["SANTAI", "SEDANG", "CEPAT"]),
  pronation: z.enum(["NETRAL", "OVER", "UNDER"]),
  budget: z.number().int().min(0),
});

export type QuizAnswers = z.infer<typeof quizAnswersSchema>;
/** Partial answers while the quiz is in progress. */
export type Draft = Partial<QuizAnswers>;

export type Weights = { terrain: number; weeklyKm: number; pace: number; pronation: number; budget: number };

type Facts = {
  terrain: string[];
  supportScore: number;
  priceReference: number;
  paceRank: number; // 0 = heaviest, 1 = lightest
};

const PACE_WANTS_LIGHT = { SANTAI: false, SEDANG: true, CEPAT: true };
const PRONATION_WANTS_SUPPORT = { NETRAL: false, OVER: true, UNDER: false };

// Score 0-100. Weights come from the DB so the formula can change without a deploy.
export function scoreProduct(facts: Facts, answers: QuizAnswers, weights: Weights): number {
  const terrain = facts.terrain.includes(answers.terrain) ? 1 : 0;
  const weekly = 1 - Math.min(1, Math.abs(answers.weeklyKm - 40) / 60);
  const pace = PACE_WANTS_LIGHT[answers.pace] ? facts.paceRank : 1 - facts.paceRank;
  const support = facts.supportScore / 10;
  const pronation = PRONATION_WANTS_SUPPORT[answers.pronation] ? support : 1 - Math.abs(support - 0.5) * 2;
  const budget =
    facts.priceReference <= answers.budget
      ? 1
      : Math.max(0, 1 - (facts.priceReference - answers.budget) / Math.max(1, answers.budget));

  const total =
    terrain * weights.terrain +
    weekly * weights.weeklyKm +
    pace * weights.pace +
    pronation * weights.pronation +
    budget * weights.budget;

  const max = Object.values(weights).reduce((sum, value) => sum + value, 0);
  return Math.round((total / (max || 1)) * 100);
}
