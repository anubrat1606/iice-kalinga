/**
 * Lightweight in-memory rate limiter (fixed window, per key).
 *
 * Good enough for a single-instance deployment and brute-force slowdown. For a
 * multi-instance/serverless setup, back this with Redis/Upstash instead — the
 * call sites won't change.
 */

interface Bucket {
  count: number;
  reset: number;
}

const STORE = new Map<string, Bucket>();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfter: number; // seconds until the window resets
}

/**
 * Record a hit for `key` and report whether it's within `limit` per `windowMs`.
 * Returns `ok: false` once the limit is exceeded for the current window.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const bucket = STORE.get(key);

  if (!bucket || now > bucket.reset) {
    STORE.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: Math.ceil(windowMs / 1000) };
  }

  bucket.count += 1;
  const retryAfter = Math.max(0, Math.ceil((bucket.reset - now) / 1000));
  if (bucket.count > limit) {
    return { ok: false, remaining: 0, retryAfter };
  }
  return { ok: true, remaining: Math.max(0, limit - bucket.count), retryAfter };
}

/** Best-effort client IP from common proxy headers. */
export function clientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}
