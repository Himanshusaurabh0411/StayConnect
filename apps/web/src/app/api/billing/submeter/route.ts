import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireHostOrStaff, getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { submeterBillCreateSchema } from "@/lib/validations";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get("propertyId");
    const bookingId = searchParams.get("bookingId");

    const where: Record<string, any> = {};

    if (guest) {
      where.bookingId = guest.bookingId;
    } else if (user) {
      if (user.role === "admin") {
        if (bookingId) where.bookingId = bookingId;
        if (propertyId) where.propertyId = propertyId;
      } else if (user.role === "owner" || user.role === "staff") {
        // IDOR prevention: host can only read bills for their own properties
        where.property = {
          ownerId: user.userId,
          ...(propertyId ? { id: propertyId } : {}),
        };
        if (bookingId) where.bookingId = bookingId;
      } else {
        // Students can only read bills on their own bookings
        where.booking = {
          tenantId: user.userId,
          ...(bookingId ? { id: bookingId } : {}),
        };
        if (propertyId) where.propertyId = propertyId;
      }
    }

    const bills = await prisma.submeterBill.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        property: { select: { name: true, locality: true } },
        room: { select: { roomNumber: true } },
        booking: { select: { bookingCode: true, guestName: true, guestPhone: true } },
      },
    });

    return NextResponse.json({ bills, count: bills.length });
  } catch (err) {
    console.error("Submeter bills GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireHostOrStaff(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const result = submeterBillCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    // Verify property ownership and booking consistency
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: { property: { select: { ownerId: true } } },
    });

    if (!booking || booking.propertyId !== data.propertyId) {
      return NextResponse.json(
        { error: "Booking or property association not found" },
        { status: 404 }
      );
    }

    if (booking.property.ownerId !== auth.user.userId && auth.user.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden. Only property owner can issue submeter bills." },
        { status: 403 }
      );
    }

    const unitsConsumed = Number((data.currentReading - data.previousReading).toFixed(2));
    const totalAmount = Math.round(unitsConsumed * data.ratePerUnit);

    const bill = await prisma.submeterBill.create({
      data: {
        propertyId: data.propertyId,
        bookingId: data.bookingId,
        roomId: data.roomId || booking.roomId || null,
        billingMonth: data.billingMonth,
        previousReading: data.previousReading,
        currentReading: data.currentReading,
        unitsConsumed,
        ratePerUnit: data.ratePerUnit,
        totalAmount,
        discomName: data.discomName,
        paymentStatus: data.paymentStatus,
        invoicePdfUrl: `/api/billing/submeter?bookingId=${data.bookingId}`,
      },
      include: {
        property: { select: { name: true } },
        booking: { select: { bookingCode: true, guestName: true, guestPhone: true } },
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "SUBMETER_BILL_CREATED",
      entityType: "SubmeterBill",
      entityId: bill.id,
      ipAddress: getClientIp(req),
      metadata: { unitsConsumed, totalAmount, billingMonth: data.billingMonth },
    });

    return NextResponse.json({ success: true, bill }, { status: 201 });
  } catch (err) {
    console.error("Submeter bill POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
