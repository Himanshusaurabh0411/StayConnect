import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { conversationStartSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp, rateLimitExceededResponse } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const where: Record<string, any> = {};
    if (guest) {
      where.bookingId = guest.bookingId;
    } else if (user) {
      if (user.role === "owner" || user.role === "staff") {
        where.hostId = user.userId;
      } else if (user.role !== "admin") {
        where.OR = [{ tenantId: user.userId }, { hostId: user.userId }];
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
  } catch (err) {
    console.error("Conversations GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimit(`chat:start:${ip}`, 20, 600);
    if (!limit.allowed) return rateLimitExceededResponse(limit.resetAt);

    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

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

    const hostUser = await prisma.user.findUnique({
      where: { id: hostId },
      select: { id: true },
    });
    if (!hostUser) {
      return NextResponse.json({ error: "Host user not found" }, { status: 404 });
    }

    if (propertyId) {
      const prop = await prisma.property.findUnique({
        where: { id: propertyId },
        select: { id: true, ownerId: true },
      });
      if (!prop) {
        return NextResponse.json({ error: "Property not found" }, { status: 404 });
      }
    }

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

    const message = await prisma.$transaction(async (tx) => {
      const msg = await tx.message.create({
        data: {
          conversationId: conversation.id,
          senderId: tenantId,
          content: initialMessage,
        },
      });
      await tx.conversation.update({
        where: { id: conversation.id },
        data: { lastMessageAt: new Date() },
      });
      return msg;
    });

    return NextResponse.json(
      { success: true, conversationId: conversation.id, message },
      { status: 201 }
    );
  } catch (err) {
    console.error("Conversation POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
