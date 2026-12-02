import { quizAnswersSchema, type Draft } from "@/lib/quiz";

export const QUESTIONS = [
  {
    key: "terrain",
    options: [
      { value: "ROAD", id: "Jalan raya / trotoar", en: "Road / pavement" },
      { value: "TRACK", id: "Trek lari", en: "Running track" },
      { value: "TRAIL", id: "Trail berbatu dan tanah", en: "Rocky trail" },
      { value: "MIXED", id: "Campuran", en: "Mixed" },
    ],
  },
  {
    key: "weeklyKm",
    options: [
      { value: 15, id: "Di bawah 20 km", en: "Under 20 km" },
      { value: 30, id: "20 – 40 km", en: "20 – 40 km" },
      { value: 55, id: "40 – 70 km", en: "40 – 70 km" },
      { value: 90, id: "Di atas 70 km", en: "Over 70 km" },
    ],
  },
  {
    key: "pace",
    options: [
      { value: "SANTAI", id: "Santai, bisa mengobrol", en: "Easy, chatty" },
      { value: "SEDANG", id: "Sedang dan stabil", en: "Steady" },
      { value: "CEPAT", id: "Cepat, sesak napas", en: "Fast, breathless" },
    ],
  },
  {
    key: "pronation",
    options: [
      { value: "NETRAL", id: "Netral", en: "Neutral" },
      { value: "OVER", id: "Masuk ke dalam (overpronasi)", en: "Rolls inward (over)" },
      { value: "UNDER", id: "Keluar (underpronasi)", en: "Rolls outward (under)" },
    ],
  },
  {
    key: "budget",
    options: [
      { value: 900_000, id: "Sampai Rp 900 ribu", en: "Up to Rp 900k" },
      { value: 1_500_000, id: "Sampai Rp 1,5 juta", en: "Up to Rp 1.5m" },
      { value: 2_500_000, id: "Sampai Rp 2,5 juta", en: "Up to Rp 2.5m" },
      { value: 5_000_000, id: "Di atas Rp 2,5 juta", en: "Above Rp 2.5m" },
    ],
  },
] as const;

export const HEADINGS: readonly (readonly [string, string])[] = [
  ["Medan yang paling sering kamu lalui?", "Terrain you run on most?"],
  ["Total jarak lari per minggu?", "Weekly running distance?"],
  ["Ritme yang paling sering kamu pakai?", "Usual pace?"],
  ["Arah kaki saat mendarat?", "How does your foot land?"],
  ["Budget maksimal?", "Maximum budget?"],
];

export type QuestionKey = (typeof QUESTIONS)[number]["key"];
export type Answers = Draft;

export const isComplete = (answers: Answers) => quizAnswersSchema.safeParse(answers).success;
