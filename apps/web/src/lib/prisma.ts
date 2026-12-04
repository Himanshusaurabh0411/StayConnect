import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL_POOLED ??
    process.env.POSTGRES_PRISMA_URL ??
    process.env.DATABASE_URL
  );
}

export function isPostgresConfigured(): boolean {
  const url = resolveDatabaseUrl() || "";
  return url.startsWith("postgresql://") || url.startsWith("postgres://");
}

export function useLocalSandboxFallback(): boolean {
  return process.env.VERCEL !== "1" && !isPostgresConfigured();
}

function createPrismaClient() {
  const url = resolveDatabaseUrl();
  return new PrismaClient({
    ...(url ? { datasourceUrl: url } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
