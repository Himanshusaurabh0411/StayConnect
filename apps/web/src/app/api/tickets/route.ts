import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { serviceTicketCreateSchema } from "@/lib/validations";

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
    const priority = searchParams.get("priority");

    const where: any = {};

    if (guest) {
      where.bookingId = guest.bookingId;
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
  } catch (err: any) {
    console.error("Tickets GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const guest = await getCurrentGuest();

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required to file ticket" }, { status: 401 });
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

    // Verify booking belongs to guest/user
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
    });

    if (!booking) {
      return NextResponse.json({ error: "Associated booking not found" }, { status: 404 });
    }

    const tenantId = user?.userId || guest?.tenantId || booking.tenantId;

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

    return NextResponse.json({ success: true, ticket }, { status: 201 });
  } catch (err: any) {
    console.error("Ticket POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
