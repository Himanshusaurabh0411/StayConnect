import { NextRequest, NextResponse } from "next/server";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

// Per-isolate fallback store when Upstash Redis is not configured
const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

function cleanupExpiredBuckets(now: number) {
  if (memoryBuckets.size < 1000) return;
  for (const [k, v] of memoryBuckets.entries()) {
    if (v.resetAt <= now) memoryBuckets.delete(k);
  }
}

export function getClientIp(req: NextRequest | Request): string {
  const headers = req.headers;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return headers.get("x-real-ip") || "unknown";
}

/**
 * Sliding-window / fixed-window rate limiter.
 * Uses Upstash Redis REST API automatically if UPSTASH_REDIS_REST_URL & TOKEN exist,
 * with a clean per-instance memory fallback for local & zero-config deployments.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const resetAt = now + windowMs;

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const pipelineRes = await fetch(`${redisUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redisToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", `rl:${key}`],
          ["EXPIRE", `rl:${key}`, String(windowSeconds), "NX"],
        ]),
      });

      if (pipelineRes.ok) {
        const results = (await pipelineRes.json()) as Array<{ result?: number }>;
        const currentCount = Number(results?.[0]?.result ?? 1);
        return {
          allowed: currentCount <= limit,
          remaining: Math.max(0, limit - currentCount),
          resetAt,
        };
      }
    } catch {
      // Fall back to in-memory bucket cleanly if Redis is unreachable
    }
  }

  cleanupExpiredBuckets(now);
  const existing = memoryBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }

  existing.count += 1;
  return {
    allowed: existing.count <= limit,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

export function rateLimitExceededResponse(resetAt: number) {
  const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
  return NextResponse.json(
    {
      error: "Too many requests. Please wait a moment before trying again.",
      retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    }
  );
}
