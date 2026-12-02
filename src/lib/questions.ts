import { z } from "zod";
import { quizAnswersSchema, type QuizAnswers } from "@/lib/quiz";

export const QUESTIONS = [
  {
    key: "terrain",
    label: "Medan yang paling sering kamu lalui?",
    options: [
      { value: "ROAD", label: "Jalan raya / trotoar" },
      { value: "TRACK", label: "Trek lari" },
      { value: "TRAIL", label: "Trail berbatu dan tanah" },
      { value: "MIXED", label: "Campuran" },
    ],
  },
  {
    key: "weeklyKm",
    label: "Total jarak lari per minggu?",
    options: [
      { value: 15, label: "Di bawah 20 km" },
      { value: 30, label: "20 – 40 km" },
      { value: 55, label: "40 – 70 km" },
      { value: 90, label: "Di atas 70 km" },
    ],
  },
  {
    key: "pace",
    label: "Ritme yang paling sering kamu pakai?",
    options: [
      { value: "SANTAI", label: "Santai, bisa mengobrol" },
      { value: "SEDANG", label: "Sedang dan stabil" },
      { value: "CEPAT", label: "Cepat, sesak napas" },
    ],
  },
  {
    key: "pronation",
    label: "Arah kaki saat mendarat?",
    options: [
      { value: "NETRAL", label: "Netral" },
      { value: "OVER", label: "Masuk ke dalam (overpronasi)" },
      { value: "UNDER", label: "Keluar (underpronasi)" },
    ],
  },
  {
    key: "budget",
    label: "Budget maksimal?",
    options: [
      { value: 900_000, label: "Sampai Rp 900 ribu" },
      { value: 1_500_000, label: "Sampai Rp 1,5 juta" },
      { value: 2_500_000, label: "Sampai Rp 2,5 juta" },
      { value: 5_000_000, label: "Di atas Rp 2,5 juta" },
    ],
  },
] as const;

export type QuestionKey = (typeof QUESTIONS)[number]["key"];
export type Answers = Partial<z.infer<typeof quizAnswersSchema>>;

export function isComplete(answers: Answers): answers is QuizAnswers {
  return quizAnswersSchema.safeParse(answers).success;
}
