import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireHostOrStaff } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const property = await prisma.property.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        owner: {
          select: {
            id: true,
            phone: true,
            email: true,
            profile: true,
          },
        },
        rooms: {
          include: {
            beds: true,
          },
        },
        visits: {
          take: 5,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...property,
      images: JSON.parse(property.imagesJson || "[]"),
      amenities: JSON.parse(property.amenitiesJson || "[]"),
      specifications: JSON.parse(property.specificationsJson || "{}"),
    });
  } catch (err: any) {
    console.error("Property GET [id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireHostOrStaff(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const body = await req.json();

    // Verify ownership
    const existing = await prisma.property.findUnique({
      where: { id },
      select: { ownerId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    if (existing.ownerId !== auth.user.userId && auth.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden. Not property owner." }, { status: 403 });
    }

    const updated = await prisma.property.update({
      where: { id },
      data: {
        ...(body.isPaused !== undefined ? { isPaused: body.isPaused } : {}),
        ...(body.availableBeds !== undefined ? { availableBeds: body.availableBeds } : {}),
        ...(body.totalBeds !== undefined ? { totalBeds: body.totalBeds } : {}),
        ...(body.monthlyRentMin !== undefined ? { monthlyRentMin: body.monthlyRentMin } : {}),
        ...(body.monthlyRentMax !== undefined ? { monthlyRentMax: body.monthlyRentMax } : {}),
        ...(body.securityDeposit !== undefined ? { securityDeposit: body.securityDeposit } : {}),
      },
    });

    return NextResponse.json({ success: true, property: updated });
  } catch (err: any) {
    console.error("Property PATCH [id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
