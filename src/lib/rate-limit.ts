import "server-only";

type Bucket = { count: number; resetAt: number };

// In-memory, fine for one Node process. Swap for Redis when running multi-instance.
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, resetAt: now + windowMs };
  }

  bucket.count += 1;
  return { ok: bucket.count <= limit, resetAt: bucket.resetAt };
}

const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip") ?? "unknown";

// Both keys must pass.
export function limitByIpAndUser(request: Request, userId: string | null, limit: number, windowMs: number) {
  const byIp = rateLimit(`ip:${clientIp(request)}`, limit, windowMs);
  if (!byIp.ok || !userId) return byIp;
  return rateLimit(`user:${userId}`, limit * 2, windowMs);
}

export const retryAfter = (resetAt: number) => ({
  "Retry-After": String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))),
});
