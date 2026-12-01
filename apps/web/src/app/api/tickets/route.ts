import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { serviceTicketCreateSchema } from "@/lib/validations";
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
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");

    const where: Record<string, any> = {};

    if (guest) {
      where.bookingId = guest.bookingId;
    } else if (user) {
      if (user.role === "admin") {
        if (propertyId) where.propertyId = propertyId;
      } else if (user.role === "owner" || user.role === "staff") {
        // IDOR prevention: always constrain to owned properties
        where.property = {
          ownerId: user.userId,
          ...(propertyId ? { id: propertyId } : {}),
        };
      } else {
        where.tenantId = user.userId;
        if (propertyId) where.propertyId = propertyId;
      }
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;

    const tickets = await prisma.serviceTicket.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        property: { select: { id: true, name: true, locality: true } },
        room: { select: { id: true, roomNumber: true } },
        tenant: {
          select: {
            id: true,
            phone: true,
            profile: { select: { displayName: true } },
          },
        },
        assignedStaff: {
          select: {
            id: true,
            phone: true,
            profile: { select: { displayName: true } },
          },
        },
      },
    });

    return NextResponse.json({ tickets, count: tickets.length });
  } catch (err) {
    console.error("Tickets GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json(
        { error: "Authentication required to file ticket" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const result = serviceTicketCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: { property: { select: { ownerId: true } } },
    });

    if (!booking || booking.propertyId !== data.propertyId) {
      return NextResponse.json(
        { error: "Associated booking or property mismatch" },
        { status: 404 }
      );
    }

    // IDOR guard: caller must own the booking/guest stay or host the property
    const isBookingTenant = user?.userId === booking.tenantId;
    const isGuestBooking = guest?.bookingId === booking.id;
    const isOwner = user?.userId === booking.property.ownerId;
    const isAdmin = user?.role === "admin";

    if (!isBookingTenant && !isGuestBooking && !isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "Forbidden. You can only file service tickets for your own stay." },
        { status: 403 }
      );
    }

    const tenantId = booking.tenantId;

    const ticket = await prisma.serviceTicket.create({
      data: {
        propertyId: data.propertyId,
        bookingId: data.bookingId,
        roomId: data.roomId || booking.roomId || null,
        tenantId,
        category: data.category,
        title: data.title,
        description: data.description,
        priority: data.priority,
        photosJson: JSON.stringify(data.photos || []),
        status: "pending",
      },
      include: {
        property: { select: { name: true } },
      },
    });

    await recordAuditLog({
      actorUserId: user?.userId ?? tenantId,
      action: "SERVICE_TICKET_CREATED",
      entityType: "ServiceTicket",
      entityId: ticket.id,
      ipAddress: getClientIp(req),
      metadata: { category: ticket.category, priority: ticket.priority },
    });

    return NextResponse.json({ success: true, ticket }, { status: 201 });
  } catch (err) {
    console.error("Ticket POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
