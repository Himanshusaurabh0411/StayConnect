import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireHostOrStaff } from "@/lib/auth";
import { propertyUpdateSchema } from "@/lib/validations";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const viewer = await getCurrentUser(req);

    const property = await prisma.property.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        owner: {
          select: {
            id: true,
            phone: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
                city: true,
              },
            },
          },
        },
        rooms: {
          include: {
            beds: {
              select: {
                id: true,
                bedIdentifier: true,
                isOccupied: true,
                monthlyRent: true,
              },
            },
          },
        },
        reviews: {
          take: 10,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!property || !property.isActive) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const canViewDirectContact = Boolean(viewer);

    return NextResponse.json({
      ...property,
      owner: {
        id: property.owner.id,
        profile: property.owner.profile,
        phone: canViewDirectContact
          ? property.owner.phone
          : `${property.owner.phone.slice(0, 6)}*****${property.owner.phone.slice(-2)}`,
      },
      images: JSON.parse(property.imagesJson || "[]"),
      amenities: JSON.parse(property.amenitiesJson || "[]"),
      specifications: JSON.parse(property.specificationsJson || "{}"),
    });
  } catch (err) {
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
    const parsed = propertyUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.property.findUnique({
      where: { id },
      select: { ownerId: true, totalBeds: true, availableBeds: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    if (existing.ownerId !== auth.user.userId && auth.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden. Not property owner." }, { status: 403 });
    }

    const d = parsed.data;
    const nextTotalBeds = d.totalBeds ?? existing.totalBeds;
    const nextAvailableBeds =
      d.availableBeds !== undefined
        ? Math.min(d.availableBeds, nextTotalBeds)
        : Math.min(existing.availableBeds, nextTotalBeds);

    const updated = await prisma.property.update({
      where: { id },
      data: {
        ...(d.isPaused !== undefined ? { isPaused: d.isPaused } : {}),
        ...(d.totalBeds !== undefined ? { totalBeds: d.totalBeds } : {}),
        ...(d.availableBeds !== undefined || d.totalBeds !== undefined
          ? { availableBeds: nextAvailableBeds }
          : {}),
        ...(d.monthlyRentMin !== undefined ? { monthlyRentMin: d.monthlyRentMin } : {}),
        ...(d.monthlyRentMax !== undefined ? { monthlyRentMax: d.monthlyRentMax } : {}),
        ...(d.securityDeposit !== undefined ? { securityDeposit: d.securityDeposit } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.amenities !== undefined ? { amenitiesJson: JSON.stringify(d.amenities) } : {}),
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "PROPERTY_UPDATED",
      entityType: "Property",
      entityId: id,
      ipAddress: getClientIp(req),
      metadata: d as Record<string, unknown>,
    });

    return NextResponse.json({ success: true, property: updated });
  } catch (err) {
    console.error("Property PATCH [id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireHostOrStaff(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const existing = await prisma.property.findUnique({
      where: { id },
      select: { ownerId: true, name: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    if (existing.ownerId !== auth.user.userId && auth.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden. Not property owner." }, { status: 403 });
    }

    await prisma.property.update({
      where: { id },
      data: { isActive: false, isPaused: true },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "PROPERTY_ARCHIVED",
      entityType: "Property",
      entityId: id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, message: "Property archived" });
  } catch (err) {
    console.error("Property DELETE [id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
