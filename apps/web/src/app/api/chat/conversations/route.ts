import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { conversationStartSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const guest = await getCurrentGuest();

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const where: any = {};
    if (guest) {
      where.bookingId = guest.bookingId;
    } else if (user) {
      if (user.role === "owner" || user.role === "staff") {
        where.hostId = user.userId;
      } else {
        where.tenantId = user.userId;
      }
    }

    const conversations = await prisma.conversation.findMany({
      where,
      orderBy: { lastMessageAt: "desc" },
      include: {
        property: { select: { id: true, name: true, locality: true } },
        host: { select: { id: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        tenant: { select: { id: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({ conversations, count: conversations.length });
  } catch (err: any) {
    console.error("Conversations GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const guest = await getCurrentGuest();

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required to chat" }, { status: 401 });
    }

    const body = await req.json();
    const result = conversationStartSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { propertyId, bookingId, hostId, initialMessage } = result.data;
    const tenantId = user?.userId || guest?.tenantId;

    if (!tenantId) {
      return NextResponse.json({ error: "Tenant identity missing" }, { status: 400 });
    }

    // Find existing conversation or create new
    let conversation = await prisma.conversation.findFirst({
      where: {
        hostId,
        tenantId,
        ...(propertyId ? { propertyId } : {}),
      },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          hostId,
          tenantId,
          propertyId: propertyId || null,
          bookingId: bookingId || guest?.bookingId || null,
          lastMessageAt: new Date(),
        },
      });
    }

    // Add initial message
    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: tenantId,
        content: initialMessage,
      },
    });

    return NextResponse.json({ success: true, conversationId: conversation.id, message }, { status: 201 });
  } catch (err: any) {
    console.error("Conversation POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
