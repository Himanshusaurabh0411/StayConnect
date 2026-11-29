import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { bookingReserveSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const guest = await getCurrentGuest();

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get("propertyId");
    const status = searchParams.get("status");

    const where: any = {};

    if (guest) {
      where.id = guest.bookingId;
    } else if (user) {
      if (user.role === "owner" || user.role === "staff") {
        if (propertyId) {
          where.propertyId = propertyId;
        } else {
          where.property = { ownerId: user.userId };
        }
      } else {
        where.tenantId = user.userId;
      }
    }

    if (status) {
      where.status = status;
    }

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: "desc" },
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
        room: true,
        bed: true,
        rentalAgreement: {
          select: { id: true, status: true, eStampSerial: true },
        },
        _count: {
          select: { serviceTickets: true },
        },
      },
    });

    return NextResponse.json({ bookings, count: bookings.length });
  } catch (err: any) {
    console.error("Bookings GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = bookingReserveSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check or find tenant user by phone
    let tenant = await prisma.user.findUnique({
      where: { phone: data.guestPhone },
    });

    if (!tenant) {
      tenant = await prisma.user.create({
        data: {
          phone: data.guestPhone,
          role: "student",
          isPhoneVerified: true,
          profile: {
            create: {
              displayName: data.guestName,
              occupation: "student",
            },
          },
        },
      });
    }

    // Generate unique booking code e.g. SC-B4819
    const randomCode = "SC-B" + Math.floor(1000 + Math.random() * 9000);
    const magicToken = "ml_" + Math.random().toString(36).substring(2) + Date.now().toString(36);

    // 10-minute hold expiry for UPI token
    const tokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const booking = await prisma.booking.create({
      data: {
        bookingCode: randomCode,
        propertyId: data.propertyId,
        roomId: data.roomId || null,
        bedId: data.bedId || null,
        tenantId: tenant.id,
        guestName: data.guestName,
        guestPhone: data.guestPhone,
        tokenAmount: data.tokenAmount,
        monthlyRent: data.monthlyRent,
        securityDeposit: data.securityDeposit,
        status: "token_held",
        paymentMethod: data.paymentMethod,
        upiTxnId: data.upiTxnId || `UPI-HOLD-${Math.floor(100000 + Math.random() * 900000)}`,
        moveInDate: new Date(data.moveInDate),
        magicLinkToken: magicToken,
        tokenExpiresAt,
        receiptUrl: `https://stayconnect.in/receipts/${randomCode}.pdf`,
      },
      include: {
        property: true,
      },
    });

    // Create draft rental agreement automatically
    const eStampNumber = "IN-DL" + Math.floor(10000000 + Math.random() * 90000000);
    await prisma.rentalAgreement.create({
      data: {
        bookingId: booking.id,
        propertyId: booking.propertyId,
        eStampSerial: eStampNumber,
        monthlyRent: booking.monthlyRent,
        securityDeposit: booking.securityDeposit,
        status: "pending_signatures",
      },
    });

    return NextResponse.json(
      {
        success: true,
        booking: {
          id: booking.id,
          bookingCode: booking.bookingCode,
          status: booking.status,
          tokenAmount: booking.tokenAmount,
          moveInDate: booking.moveInDate,
          tokenExpiresAt: booking.tokenExpiresAt,
          guestName: booking.guestName,
          propertyName: booking.property.name,
          magicLinkToken: booking.magicLinkToken,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Booking reservation error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
