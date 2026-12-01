import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest, requireAuth } from "@/lib/auth";
import { bookingStatusUpdateSchema } from "@/lib/validations";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const VALID_TRANSITIONS: Record<string, string[]> = {
  pending_payment: ["token_held", "cancelled"],
  token_held: ["confirmed", "active_stay", "cancelled"],
  confirmed: ["active_stay", "cancelled"],
  active_stay: ["checked_out"],
  checked_out: [],
  cancelled: [],
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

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

    const isHost =
      (user?.role === "owner" || user?.role === "staff") &&
      booking.property.ownerId === user.userId;
    const isAdmin = user?.role === "admin";
    const isTenant = user?.userId === booking.tenantId;
    const isGuest = guest?.bookingId === booking.id;

    if (!isHost && !isAdmin && !isTenant && !isGuest) {
      return NextResponse.json({ error: "Unauthorized access to this booking" }, { status: 403 });
    }

    return NextResponse.json({ booking });
  } catch (err) {
    console.error("Booking GET [id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth(req);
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

    const isOwner = existing.property.ownerId === auth.user.userId;
    const isAdmin = auth.user.role === "admin";
    const isTenant = existing.tenantId === auth.user.userId;

    // Tenants may only cancel their own booking; Hosts/Admins handle lifecycle progression
    if (!isOwner && !isAdmin) {
      if (!(isTenant && status === "cancelled")) {
        return NextResponse.json(
          { error: "Forbidden. Only property owner or admin can update booking status." },
          { status: 403 }
        );
      }
    }

    const allowedNext = VALID_TRANSITIONS[existing.status] ?? [];
    if (status !== existing.status && !allowedNext.includes(status)) {
      return NextResponse.json(
        { error: `Invalid state transition from "${existing.status}" to "${status}".` },
        { status: 400 }
      );
    }

    const shouldReleaseBed =
      (status === "cancelled" || status === "checked_out") &&
      existing.status !== "cancelled" &&
      existing.status !== "checked_out";

    const updated = await prisma.$transaction(async (tx) => {
      if (shouldReleaseBed) {
        if (existing.bedId) {
          await tx.bed.update({
            where: { id: existing.bedId },
            data: { isOccupied: false, occupantId: null },
          });
        }
        if (existing.roomId) {
          await tx.room.update({
            where: { id: existing.roomId },
            data: { availableBeds: { increment: 1 } },
          });
        }
        await tx.property.update({
          where: { id: existing.propertyId },
          data: { availableBeds: { increment: 1 } },
        });
      }

      return tx.booking.update({
        where: { id: existing.id },
        data: {
          status,
          ...(moveOutDate ? { moveOutDate: new Date(moveOutDate) } : {}),
        },
        include: {
          property: true,
        },
      });
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "BOOKING_STATUS_UPDATED",
      entityType: "Booking",
      entityId: existing.id,
      ipAddress: getClientIp(req),
      metadata: { from: existing.status, to: status },
    });

    return NextResponse.json({ success: true, booking: updated });
  } catch (err) {
    console.error("Booking PATCH [id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
