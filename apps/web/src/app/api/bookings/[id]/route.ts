import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest, requireHostOrStaff } from "@/lib/auth";
import { bookingStatusUpdateSchema } from "@/lib/validations";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    const guest = await getCurrentGuest();

    const booking = await prisma.booking.findFirst({
      where: {
        OR: [{ id }, { bookingCode: id }],
      },
      include: {
        property: true,
        room: true,
        bed: true,
        rentalAgreement: true,
        serviceTickets: {
          orderBy: { createdAt: "desc" },
        },
        submeterBills: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Permission check: Host of property, tenant of booking, or guest with matching bookingId
    const isHost = user?.role === "owner" && booking.property.ownerId === user.userId;
    const isAdmin = user?.role === "admin";
    const isTenant = user?.userId === booking.tenantId;
    const isGuest = guest?.bookingId === booking.id;

    if (!isHost && !isAdmin && !isTenant && !isGuest) {
      return NextResponse.json({ error: "Unauthorized access to this booking" }, { status: 403 });
    }

    return NextResponse.json({ booking });
  } catch (err: any) {
    console.error("Booking GET [id] error:", err);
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
    const result = bookingStatusUpdateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { status, moveOutDate } = result.data;

    const existing = await prisma.booking.findFirst({
      where: { OR: [{ id }, { bookingCode: id }] },
      include: { property: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (existing.property.ownerId !== auth.user.userId && auth.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden. Not property owner." }, { status: 403 });
    }

    const updated = await prisma.booking.update({
      where: { id: existing.id },
      data: {
        status,
        ...(moveOutDate ? { moveOutDate: new Date(moveOutDate) } : {}),
      },
      include: {
        property: true,
      },
    });

    return NextResponse.json({ success: true, booking: updated });
  } catch (err: any) {
    console.error("Booking PATCH [id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
