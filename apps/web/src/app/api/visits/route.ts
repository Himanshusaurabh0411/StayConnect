import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireAuth, normalizeIndianPhone } from "@/lib/auth";
import { propertyVisitSchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error || "Login required" }, { status: auth.status });
    }
    const user = auth.user;

    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get("propertyId");
    const status = searchParams.get("status");

    const where: Record<string, any> = {};
    if (user.role === "admin") {
      if (propertyId) where.propertyId = propertyId;
    } else if (user.role === "owner" || user.role === "staff") {
      // IDOR fix: scope strictly to host's properties
      where.property = {
        ownerId: user.userId,
        ...(propertyId ? { id: propertyId } : {}),
      };
    } else {
      // Students only see visits matching their verified phone
      where.visitorPhone = normalizeIndianPhone(user.phone);
      if (propertyId) where.propertyId = propertyId;
    }

    if (status && status !== "all") {
      where.status = status;
    }

    const visits = await prisma.propertyVisit.findMany({
      where,
      orderBy: { preferredDate: "asc" },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            locality: true,
            city: true,
            primaryImageUrl: true,
          },
        },
      },
    });

    return NextResponse.json({ visits, count: visits.length });
  } catch (err) {
    console.error("Visits GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimit(`visit:create:${ip}`, 10, 900);
    if (!limit.allowed) return rateLimitExceededResponse(limit.resetAt);

    const body = await req.json();
    const result = propertyVisitSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    const property = await prisma.property.findUnique({
      where: { id: data.propertyId },
      select: { id: true, isActive: true },
    });

    if (!property || !property.isActive) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const visit = await prisma.propertyVisit.create({
      data: {
        propertyId: property.id,
        visitorName: data.visitorName,
        visitorPhone: normalizeIndianPhone(data.visitorPhone),
        visitorRole: data.visitorRole,
        visitType: data.visitType,
        preferredDate: new Date(data.preferredDate),
        timeSlot: data.timeSlot,
        notes: data.notes || null,
        status: "requested",
      },
      include: {
        property: { select: { name: true, locality: true } },
      },
    });

    await recordAuditLog({
      action: "PROPERTY_VISIT_REQUESTED",
      entityType: "PropertyVisit",
      entityId: visit.id,
      ipAddress: ip,
      metadata: { propertyId: property.id, visitType: visit.visitType },
    });

    return NextResponse.json({ success: true, visit }, { status: 201 });
  } catch (err) {
    console.error("Visit POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
