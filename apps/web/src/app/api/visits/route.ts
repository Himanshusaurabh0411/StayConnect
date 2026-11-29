import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { propertyVisitSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Host login required" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get("propertyId");
    const status = searchParams.get("status");

    const where: any = {};
    if (user.role === "owner" || user.role === "staff") {
      if (propertyId) {
        where.propertyId = propertyId;
      } else {
        where.property = { ownerId: user.userId };
      }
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
  } catch (err: any) {
    console.error("Visits GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = propertyVisitSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    const visit = await prisma.propertyVisit.create({
      data: {
        propertyId: data.propertyId,
        visitorName: data.visitorName,
        visitorPhone: data.visitorPhone,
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

    return NextResponse.json({ success: true, visit }, { status: 201 });
  } catch (err: any) {
    console.error("Visit POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
