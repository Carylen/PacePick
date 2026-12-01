import "server-only";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { apiError } from "@/lib/api";

export type SessionUser = { id: string; email: string | null; role: "USER" | "ADMIN" };

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return null;
  return {
    id: user.id,
    email: user.email ?? null,
    role: user.role === "ADMIN" ? "ADMIN" : "USER",
  };
}

/**
 * Wajib dipanggil di setiap route handler dan server action admin.
 * Middleware saja tidak cukup — matcher bisa bocor saat route baru ditambah.
 */
export async function requireAdmin(): Promise<SessionUser | NextResponse> {
  const user = await getSessionUser();
  if (!user) return apiError("UNAUTHORIZED", "Perlu masuk sebagai admin.");
  if (user.role !== "ADMIN") return apiError("FORBIDDEN", "Akun ini bukan admin.");
  return user;
}

export async function requireUser(): Promise<SessionUser | NextResponse> {
  const user = await getSessionUser();
  if (!user) return apiError("UNAUTHORIZED", "Perlu masuk lebih dulu.");
  return user;
}

export function isApiError(value: unknown): value is NextResponse {
  return value instanceof NextResponse;
}
