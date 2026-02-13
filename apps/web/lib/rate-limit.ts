/**
 * In-memory IP rate limiter for abuse protection.
 * Suitable for single-instance deployment. For serverless/multi-instance,
 * consider a shared store (e.g. Upstash Redis).
 */

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 5;

const store = new Map<
  string,
  { count: number; windowStart: number }
>();

function now() {
  return Date.now();
}

export function checkEarlyAccessRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const n = now();
  const entry = store.get(ip);

  if (!entry) {
    store.set(ip, { count: 1, windowStart: n });
    return { allowed: true };
  }

  if (n - entry.windowStart >= WINDOW_MS) {
    store.set(ip, { count: 1, windowStart: n });
    return { allowed: true };
  }

  if (entry.count >= MAX_REQUESTS) {
    const retryAfterSeconds = Math.ceil((entry.windowStart + WINDOW_MS - n) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  entry.count += 1;
  return { allowed: true };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}
