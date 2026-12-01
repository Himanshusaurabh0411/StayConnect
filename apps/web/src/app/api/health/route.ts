import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();
  const startedAt = Date.now();
  let dbConnected = false;
  let dbLatencyMs: number | null = null;
  let dbError: string | null = null;

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
    dbLatencyMs = Date.now() - startedAt;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database unreachable";
  }

  const authConfigured = Boolean(
    process.env.JWT_SECRET ||
      process.env.AUTH_SECRET ||
      process.env.NEXTAUTH_SECRET ||
      process.env.NODE_ENV !== "production"
  );
  const blobConfigured = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  const healthy = dbConnected && authConfigured;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      database: dbConnected ? "connected" : "disconnected",
      dbLatencyMs,
      ...(dbError && process.env.NODE_ENV !== "production" ? { dbError } : {}),
      services: {
        postgres: dbConnected,
        auth: authConfigured,
        blobStorage: blobConfigured,
        rateLimiter: process.env.UPSTASH_REDIS_REST_URL ? "upstash_redis" : "memory_fallback",
      },
      timestamp: new Date().toISOString(),
    },
    { status: dbConnected ? 200 : 503 }
  );
}
