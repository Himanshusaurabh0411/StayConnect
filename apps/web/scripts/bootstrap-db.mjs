import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

async function bootstrap() {
  const dbUrl = process.env.DATABASE_URL || "";
  if (!dbUrl.startsWith("postgresql://") && !dbUrl.startsWith("postgres://")) {
    console.log("ℹ️ Skipping Postgres schema bootstrap (DATABASE_URL is not PostgreSQL).");
    return;
  }

  console.log("🗄️ Synchronizing PostgreSQL schema via prisma db push...");
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });

  const prisma = new PrismaClient();
  try {
    const count = await prisma.property.count();
    // Perform a one-time clean reset if previously injected test/hardcoded host exists, or if DB is empty
    const legacyTestHost = await prisma.user.findUnique({
      where: { phone: "+91 93183 75856" },
      select: { id: true },
    });

    if (count === 0 || legacyTestHost) {
      console.log("🌱 Initializing clean StayConnect PostgreSQL database & catalog...");
      execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
    } else {
      console.log(`✓ Database ready with ${count} properties. Preserving live registered users.`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

bootstrap().catch((err) => {
  console.error("❌ Database bootstrap failed:", err);
  process.exit(1);
});
