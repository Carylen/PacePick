import { NextResponse } from "next/server";

type Code = "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "RATE_LIMITED" | "INTERNAL";

const STATUS: Record<Code, number> = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION: 422,
  RATE_LIMITED: 429,
  INTERNAL: 500,
};

export function apiError(code: Code, message: string, headers?: HeadersInit) {
  return NextResponse.json({ error: { code, message } }, { status: STATUS[code], headers });
}

export function apiOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}
