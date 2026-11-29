import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireHostOrStaff, getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { submeterBillCreateSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const guest = await getCurrentGuest();

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get("propertyId");
    const bookingId = searchParams.get("bookingId");

    const where: any = {};
    if (guest) {
      where.bookingId = guest.bookingId;
    } else if (bookingId) {
      where.bookingId = bookingId;
    } else if (propertyId) {
      where.propertyId = propertyId;
    } else if (user?.role === "owner" || user?.role === "staff") {
      where.property = { ownerId: user.userId };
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
  } catch (err: any) {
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
    const unitsConsumed = Math.max(0, data.currentReading - data.previousReading);
    const totalAmount = Math.round(unitsConsumed * data.ratePerUnit);

    const bill = await prisma.submeterBill.create({
      data: {
        propertyId: data.propertyId,
        bookingId: data.bookingId,
        roomId: data.roomId || null,
        billingMonth: data.billingMonth,
        previousReading: data.previousReading,
        currentReading: data.currentReading,
        unitsConsumed,
        ratePerUnit: data.ratePerUnit,
        totalAmount,
        discomName: data.discomName,
        paymentStatus: data.paymentStatus,
        invoicePdfUrl: `https://stayconnect.in/invoices/INV-${Date.now().toString().slice(-6)}.pdf`,
      },
      include: {
        property: { select: { name: true } },
        booking: { select: { bookingCode: true, guestName: true, guestPhone: true } },
      },
    });

    return NextResponse.json({ success: true, bill }, { status: 201 });
  } catch (err: any) {
    console.error("Submeter bill POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
