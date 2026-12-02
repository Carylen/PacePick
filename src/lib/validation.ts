import { z } from "zod";

// API layer is English only; the UI localises from the error code.
export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  callbackUrl: z.string().optional(),
});

export const productSchema = z.object({
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/, "Slug allows lowercase letters, digits and dashes."),
  name: z.string().min(3, "Name is too short."),
  description: z.string().min(10, "Description is too short."),
  brandId: z.string().min(1, "Pick a brand."),
  terrain: z.array(z.enum(["ROAD", "TRAIL", "TRACK", "MIXED"])).min(1, "Pick at least one terrain."),
  dropMm: z.number().int().min(0).max(20),
  cushionScore: z.number().int().min(0).max(10),
  weightGram: z.number().int().min(80).max(600),
  supportScore: z.number().int().min(0).max(10),
  priceReference: z.number().int().min(0),
  isPublished: z.boolean().default(false),
});
