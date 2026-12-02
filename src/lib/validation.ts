import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email belum benar."),
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
  callbackUrl: z.string().optional(),
});
