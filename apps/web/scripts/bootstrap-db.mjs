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
    if (count === 0) {
      console.log("🌱 Empty database detected. Running initial StayConnect seed...");
      execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
    } else {
      console.log(`✓ Database already contains ${count} properties. Skipping seed.`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

bootstrap().catch((err) => {
  console.error("❌ Database bootstrap failed:", err);
  process.exit(1);
});
