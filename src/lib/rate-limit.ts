import { getDatabase } from "./mongodb";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

/**
 * MongoDB-backed sliding-window rate limiter for auth, booking, upload, and contact routes.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  try {
    const db = await getDatabase();
    const col = db.collection("rateLimits");
    const now = new Date();
    const windowStart = new Date(now.getTime() - windowMs);

    const count = await col.countDocuments({
      key,
      createdAt: { $gte: windowStart },
    });

    if (count >= limit) {
      return {
        allowed: false,
        retryAfterSec: Math.ceil(windowMs / 1000),
      };
    }

    await col.insertOne({ key, createdAt: now });
    return { allowed: true, retryAfterSec: 0 };
  } catch {
    // Fail open only if Mongo rate-limit storage has a transient issue
    return { allowed: true, retryAfterSec: 0 };
  }
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip") || "unknown";
}
