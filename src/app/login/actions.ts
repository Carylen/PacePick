"use server";

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export type LoginError = "BAD_EMAIL" | "BAD_PASSWORD" | "CREDENTIALS";
export type LoginState = { error?: LoginError; callbackUrl?: string };

// Only internal paths, so callbackUrl cannot be used as an open redirect.
const safePath = (value: string | undefined) =>
  value?.startsWith("/") && !value.startsWith("//") ? value : "/";

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
    callbackUrl: formData.get("callbackUrl") ?? undefined,
  };
  const parsed = loginSchema.safeParse(raw);
  const target = safePath(typeof raw.callbackUrl === "string" ? raw.callbackUrl : undefined);

  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return { error: field === "password" ? "BAD_PASSWORD" : "BAD_EMAIL", callbackUrl: target };
  }

  try {
    await signIn("credentials", { email: parsed.data.email, password: parsed.data.password, redirectTo: target });
  } catch (error) {
    if (error instanceof AuthError) return { error: "CREDENTIALS", callbackUrl: target };
    throw error;
  }

  redirect(target);
}
