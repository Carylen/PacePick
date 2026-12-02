"use server";

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export type LoginState = { error?: string; callbackUrl?: string };

// Only internal paths, so callbackUrl cannot be used as an open redirect.
const safePath = (value: string | undefined) =>
  value?.startsWith("/") && !value.startsWith("//") ? value : "/";

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    callbackUrl: formData.get("callbackUrl") ?? undefined,
  });

  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const target = safePath(parsed.data.callbackUrl);

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: target,
    });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Email atau kata sandi salah.", callbackUrl: target };
    throw error;
  }

  redirect(target);
}
