import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireAuth } from "@/lib/auth";
import { reviewCreateSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp, rateLimitExceededResponse } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get("propertyId");
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "20")));

    const reviews = await prisma.review.findMany({
      where: propertyId ? { propertyId } : undefined,
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        property: { select: { id: true, name: true, city: true, locality: true } },
      },
    });

    return NextResponse.json({ reviews, count: reviews.length });
  } catch (err) {
    console.error("Reviews GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const rate = await checkRateLimit(`review:create:${auth.user.userId}`, 10, 3600);
    if (!rate.allowed) return rateLimitExceededResponse(rate.resetAt);

    const body = await req.json();
    const parsed = reviewCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const property = await prisma.property.findUnique({
      where: { id: d.propertyId },
      select: { id: true, isActive: true },
    });

    if (!property || !property.isActive) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const currentUser = await getCurrentUser(req);
    const dbProfile = await prisma.userProfile.findUnique({
      where: { userId: auth.user.userId },
      select: { displayName: true },
    });

    const verifiedStay = await prisma.booking.findFirst({
      where: {
        propertyId: d.propertyId,
        tenantId: auth.user.userId,
        status: { in: ["confirmed", "active_stay", "checked_out"] },
      },
      select: { id: true },
    });

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          propertyId: d.propertyId,
          userId: auth.user.userId,
          reviewerName: d.reviewerName || dbProfile?.displayName || "Verified Resident",
          stayDurationMonths: d.stayDurationMonths,
          overallRating: Number(d.overallRating.toFixed(1)),
          cleanlinessRating: d.cleanlinessRating,
          foodRating: d.foodRating,
          ownerRating: d.ownerRating,
          waterRating: d.waterRating,
          electricityRating: d.electricityRating,
          securityRating: d.securityRating,
          maintenanceRating: d.maintenanceRating,
          comment: d.comment,
          isVerifiedResident: Boolean(verifiedStay || currentUser),
        },
      });

      const aggregate = await tx.review.aggregate({
        where: { propertyId: d.propertyId },
        _avg: { overallRating: true },
        _count: { id: true },
      });

      await tx.property.update({
        where: { id: d.propertyId },
        data: {
          averageRating: Number((aggregate._avg.overallRating ?? d.overallRating).toFixed(1)),
          reviewCount: aggregate._count.id,
        },
      });

      return created;
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "REVIEW_SUBMITTED",
      entityType: "Review",
      entityId: review.id,
      ipAddress: getClientIp(req),
      metadata: { propertyId: d.propertyId, rating: review.overallRating },
    });

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (err) {
    console.error("Reviews POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
