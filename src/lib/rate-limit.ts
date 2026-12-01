import "server-only";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/**
 * Rate limit in-memory, cukup untuk satu proses Node.
 * Saat deploy multi-instance ganti ke Redis (REDIS_URL sudah ada di .env).
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  bucket.count += 1;
  const ok = bucket.count <= limit;
  return { ok, remaining: Math.max(0, limit - bucket.count), resetAt: bucket.resetAt };
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

/** Kunci ganda: per IP dan per user — dua-duanya harus lolos. */
export function limitByIpAndUser(request: Request, userId: string | null, limit: number, windowMs: number) {
  const ipResult = rateLimit(`ip:${clientIp(request)}`, limit, windowMs);
  if (!ipResult.ok) return ipResult;
  if (!userId) return ipResult;
  return rateLimit(`user:${userId}`, limit * 2, windowMs);
}

export function rateLimitHeaders(resetAt: number) {
  return {
    "Retry-After": String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))),
  };
}
