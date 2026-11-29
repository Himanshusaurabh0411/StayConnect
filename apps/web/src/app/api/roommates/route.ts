import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city")?.toLowerCase();
    const sleep = searchParams.get("sleep");
    const diet = searchParams.get("diet");
    const maxBudget = searchParams.get("maxBudget") ? Number(searchParams.get("maxBudget")) : undefined;

    const where: any = { isActive: true };

    if (city && city !== "all") {
      where.city = { contains: city };
    }
    if (sleep && sleep !== "all") {
      where.sleepHabit = sleep;
    }
    if (diet && diet !== "all") {
      where.dietHabit = diet;
    }
    if (maxBudget) {
      where.budgetMin = { lte: maxBudget };
    }

    const roommates = await prisma.roommateProfile.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const formatted = roommates.map((r) => ({
      ...r,
      preferredLocalities: JSON.parse(r.preferredLocalities || "[]"),
    }));

    return NextResponse.json({ roommates: formatted, count: formatted.length });
  } catch (err: any) {
    console.error("Roommates GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }

    const body = await req.json();

    const profile = await prisma.roommateProfile.upsert({
      where: { userId: user.userId },
      create: {
        userId: user.userId,
        displayName: body.displayName || "Student",
        avatarUrl: body.avatarUrl || null,
        gender: body.gender || null,
        age: body.age || 20,
        occupation: body.occupation || "student",
        occupationDetail: body.occupationDetail || null,
        city: body.city || "Bhopal",
        preferredLocalities: JSON.stringify(body.preferredLocalities || []),
        budgetMin: body.budgetMin || 5000,
        budgetMax: body.budgetMax || 10000,
        sleepHabit: body.sleepHabit || "early",
        dietHabit: body.dietHabit || "veg",
        studyHabit: body.studyHabit || "quiet",
        bio: body.bio || null,
        isActive: true,
      },
      update: {
        ...(body.displayName ? { displayName: body.displayName } : {}),
        ...(body.city ? { city: body.city } : {}),
        ...(body.budgetMin ? { budgetMin: body.budgetMin } : {}),
        ...(body.budgetMax ? { budgetMax: body.budgetMax } : {}),
        ...(body.sleepHabit ? { sleepHabit: body.sleepHabit } : {}),
        ...(body.dietHabit ? { dietHabit: body.dietHabit } : {}),
        ...(body.bio ? { bio: body.bio } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      },
    });

    return NextResponse.json({ success: true, profile });
  } catch (err: any) {
    console.error("Roommate profile POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
