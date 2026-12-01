import { z } from "zod";

// Bentuk jawaban yang dikirim klien, sekali pakai untuk route dan halaman.
export { quizAnswersSchema } from "@/lib/quiz";

const loginSchema = z.object({
  email: z.string().email("Email belum benar."),
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
  callbackUrl: z.string().default("/"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export { loginSchema };
