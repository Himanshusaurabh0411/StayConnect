import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { roommateProfileUpsertSchema } from "@/lib/validations";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city")?.trim();
    const sleep = searchParams.get("sleep");
    const diet = searchParams.get("diet");
    const maxBudget = searchParams.get("maxBudget")
      ? Number(searchParams.get("maxBudget"))
      : undefined;

    const where: Record<string, any> = { isActive: true };

    if (city && city.toLowerCase() !== "all") {
      where.city = { contains: city, mode: "insensitive" };
    }
    if (sleep && sleep !== "all") {
      where.sleepHabit = sleep;
    }
    if (diet && diet !== "all") {
      where.dietHabit = diet;
    }
    if (maxBudget && !Number.isNaN(maxBudget)) {
      where.budgetMin = { lte: maxBudget };
    }

    const roommates = await prisma.roommateProfile.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            isPhoneVerified: true,
          },
        },
      },
    });

    const formatted = roommates.map((r) => ({
      ...r,
      isPhoneVerified: r.user.isPhoneVerified,
      preferredLocalities: JSON.parse(r.preferredLocalities || "[]"),
    }));

    return NextResponse.json({ roommates: formatted, count: formatted.length });
  } catch (err) {
    console.error("Roommates GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const parsed = roommateProfileUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.budgetMax < d.budgetMin) {
      return NextResponse.json(
        { error: "budgetMax must be greater than or equal to budgetMin" },
        { status: 400 }
      );
    }

    const profile = await prisma.roommateProfile.upsert({
      where: { userId: auth.user.userId },
      create: {
        userId: auth.user.userId,
        displayName: d.displayName,
        avatarUrl: d.avatarUrl ?? null,
        gender: d.gender ?? null,
        age: d.age ?? 21,
        occupation: d.occupation,
        occupationDetail: d.occupationDetail ?? null,
        city: d.city,
        preferredLocalities: JSON.stringify(d.preferredLocalities || []),
        budgetMin: d.budgetMin,
        budgetMax: d.budgetMax,
        sleepHabit: d.sleepHabit,
        dietHabit: d.dietHabit,
        studyHabit: d.studyHabit,
        bio: d.bio ?? null,
        isActive: d.isActive ?? true,
      },
      update: {
        displayName: d.displayName,
        avatarUrl: d.avatarUrl ?? undefined,
        gender: d.gender ?? undefined,
        age: d.age ?? undefined,
        occupation: d.occupation,
        occupationDetail: d.occupationDetail ?? undefined,
        city: d.city,
        preferredLocalities: JSON.stringify(d.preferredLocalities || []),
        budgetMin: d.budgetMin,
        budgetMax: d.budgetMax,
        sleepHabit: d.sleepHabit,
        dietHabit: d.dietHabit,
        studyHabit: d.studyHabit,
        bio: d.bio ?? undefined,
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "ROOMMATE_PROFILE_UPSERTED",
      entityType: "RoommateProfile",
      entityId: profile.id,
      ipAddress: getClientIp(req),
      metadata: { city: d.city },
    });

    return NextResponse.json({ success: true, profile });
  } catch (err) {
    console.error("Roommate profile POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
