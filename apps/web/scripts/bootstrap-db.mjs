import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const PRIMARY_HOST_PHONE = "+91 93183 75856";
const PRIMARY_HOST_PASSWORD_HASH =
  "$2b$12$PjasOEf0JeL8WxOzCe3kseJs3fzzAeeODigSWxFc2cj0cN52L3mXS";

async function ensurePrimaryHostAccount(prisma) {
  let org = await prisma.organization.findFirst({
    where: { slug: "stayconnect-prime" },
  });

  if (!org) {
    org = await prisma.organization.create({
      data: {
        name: "StayConnect Host Homes",
        slug: "stayconnect-host-homes",
      },
    });
  }

  const existing = await prisma.user.findUnique({
    where: { phone: PRIMARY_HOST_PHONE },
    include: { profile: true },
  });

  let hostId;
  if (!existing) {
    const created = await prisma.user.create({
      data: {
        phone: PRIMARY_HOST_PHONE,
        role: "owner",
        organizationId: org.id,
        passwordHash: PRIMARY_HOST_PASSWORD_HASH,
        isPhoneVerified: true,
        isActive: true,
        profile: {
          create: {
            displayName: "Himanshu Saurabh",
            occupation: "host",
            city: "Delhi",
            workplaceName: org.name,
          },
        },
      },
    });
    hostId = created.id;
    console.log("✓ Provisioned host account for +91 93183 75856");
  } else {
    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: {
        role: existing.role === "admin" ? "admin" : "owner",
        passwordHash: PRIMARY_HOST_PASSWORD_HASH,
        isPhoneVerified: true,
        isActive: true,
        organizationId: existing.organizationId || org.id,
        profile: existing.profile
          ? {
              update: {
                displayName: existing.profile.displayName || "Himanshu Saurabh",
                occupation: "host",
              },
            }
          : {
              create: {
                displayName: "Himanshu Saurabh",
                occupation: "host",
                city: "Delhi",
                workplaceName: org.name,
              },
            },
      },
    });
    hostId = updated.id;
    console.log("✓ Verified host credentials for +91 93183 75856");
  }

  // Ensure the host owns starter Delhi/Noida properties if they currently have 0 listings
  const ownedCount = await prisma.property.count({ where: { ownerId: hostId } });
  if (ownedCount === 0) {
    await prisma.property.updateMany({
      where: { id: { in: ["p-noida-1", "p-delhi-1"] } },
      data: { ownerId: hostId },
    });
    console.log("✓ Assigned starter Noida & Delhi properties to host +91 93183 75856");
  }
}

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

    await ensurePrimaryHostAccount(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

bootstrap().catch((err) => {
  console.error("❌ Database bootstrap failed:", err);
  process.exit(1);
});
