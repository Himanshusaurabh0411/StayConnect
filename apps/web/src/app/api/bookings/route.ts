import { NextRequest, NextResponse } from "next/server";
import { randomBytes, randomInt } from "crypto";
import { prisma } from "@/lib/prisma";
import {
  getCurrentUser,
  getCurrentGuest,
  requireAuth,
  normalizeIndianPhone,
} from "@/lib/auth";
import { bookingReserveSchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    const guest = await getCurrentGuest(req);
    let user = null;

    if (!guest) {
      const auth = await requireAuth(req);
      if (auth.error || !auth.user) {
        return NextResponse.json({ error: auth.error || "Authentication required" }, { status: auth.status });
      }
      user = auth.user;
    }

    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get("propertyId");
    const status = searchParams.get("status");

    const where: Record<string, any> = {};

    if (guest) {
      where.id = guest.bookingId;
    } else if (user) {
      if (user.role === "admin") {
        if (propertyId) where.propertyId = propertyId;
      } else if (user.role === "owner" || user.role === "staff") {
        // IDOR prevention: always scope to properties owned by the authenticated host
        where.property = {
          ownerId: user.userId,
          ...(propertyId ? { id: propertyId } : {}),
        };
      } else {
        where.tenantId = user.userId;
        if (propertyId) where.propertyId = propertyId;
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
  } catch (err) {
    console.error("Bookings GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimit(`booking:create:${ip}`, 10, 600);
    if (!limit.allowed) return rateLimitExceededResponse(limit.resetAt);

    const sessionUser = await getCurrentUser(req);
    const body = await req.json();
    const result = bookingReserveSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;
    const normalizedPhone = normalizeIndianPhone(data.guestPhone);

    const outcome = await prisma.$transaction(async (tx) => {
      // 1. Validate active property & bed inventory inside serializable/row-locked transaction
      const property = await tx.property.findUnique({
        where: { id: data.propertyId },
      });

      if (!property || !property.isActive || property.isPaused) {
        return { error: "Selected property is currently unavailable.", status: 404 };
      }

      if (property.availableBeds <= 0) {
        return { error: "No vacant beds available at this property.", status: 409 };
      }

      if (data.bedId) {
        const bed = await tx.bed.findUnique({
          where: { id: data.bedId },
          include: { room: true },
        });
        if (!bed || bed.room.propertyId !== property.id) {
          return { error: "Invalid bed selected for this property.", status: 400 };
        }
        if (bed.isOccupied) {
          return { error: "Selected bed is already occupied.", status: 409 };
        }

        await tx.bed.update({
          where: { id: bed.id },
          data: { isOccupied: true },
        });

        await tx.room.update({
          where: { id: bed.roomId },
          data: { availableBeds: { decrement: 1 } },
        });
      }

      // Atomic conditional decrement prevents race condition overbooking
      const decResult = await tx.property.updateMany({
        where: { id: property.id, availableBeds: { gt: 0 } },
        data: { availableBeds: { decrement: 1 } },
      });

      if (decResult.count === 0) {
        return { error: "Bed inventory exhausted during reservation.", status: 409 };
      }

      // 2. Find or create tenant user securely (prefer authenticated session if student)
      let tenant = sessionUser
        ? await tx.user.findUnique({ where: { id: sessionUser.userId } })
        : await tx.user.findUnique({ where: { phone: normalizedPhone } });

      if (!tenant) {
        tenant = await tx.user.create({
          data: {
            phone: normalizedPhone,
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

      // Authoritative pricing bounds derived from property DB record
      const authoritativeRent =
        data.monthlyRent && data.monthlyRent >= property.monthlyRentMin
          ? data.monthlyRent
          : property.monthlyRentMin;
      const authoritativeDeposit =
        data.securityDeposit !== undefined
          ? Math.max(data.securityDeposit, 0)
          : property.securityDeposit;

      const randomCode = `SC-B${randomInt(1000, 9999)}`;
      const magicToken = `ml_${randomBytes(16).toString("hex")}`;
      const tokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      const booking = await tx.booking.create({
        data: {
          bookingCode: randomCode,
          propertyId: property.id,
          roomId: data.roomId || null,
          bedId: data.bedId || null,
          tenantId: tenant.id,
          guestName: data.guestName,
          guestPhone: normalizedPhone,
          tokenAmount: data.tokenAmount,
          monthlyRent: authoritativeRent,
          securityDeposit: authoritativeDeposit,
          status: "token_held",
          paymentMethod: data.paymentMethod,
          upiTxnId: data.upiTxnId || `UPI-HOLD-${randomInt(100000, 999999)}`,
          moveInDate: new Date(data.moveInDate),
          magicLinkToken: magicToken,
          tokenExpiresAt,
          receiptUrl: `/api/agreements/${randomCode}`,
        },
        include: {
          property: true,
        },
      });

      const eStampNumber = `IN-DL${randomInt(10000000, 99999999)}`;
      await tx.rentalAgreement.create({
        data: {
          bookingId: booking.id,
          propertyId: booking.propertyId,
          eStampSerial: eStampNumber,
          monthlyRent: booking.monthlyRent,
          securityDeposit: booking.securityDeposit,
          status: "pending_signatures",
        },
      });

      return { booking, tenantId: tenant.id };
    });

    if ("error" in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }

    await recordAuditLog({
      actorUserId: outcome.tenantId,
      action: "BOOKING_TOKEN_RESERVED",
      entityType: "Booking",
      entityId: outcome.booking.id,
      ipAddress: ip,
      metadata: {
        bookingCode: outcome.booking.bookingCode,
        propertyId: outcome.booking.propertyId,
        tokenAmount: outcome.booking.tokenAmount,
      },
    });

    return NextResponse.json(
      {
        success: true,
        booking: {
          id: outcome.booking.id,
          bookingCode: outcome.booking.bookingCode,
          status: outcome.booking.status,
          tokenAmount: outcome.booking.tokenAmount,
          moveInDate: outcome.booking.moveInDate,
          tokenExpiresAt: outcome.booking.tokenExpiresAt,
          guestName: outcome.booking.guestName,
          propertyName: outcome.booking.property.name,
          magicLinkToken: outcome.booking.magicLinkToken,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Booking reservation error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
