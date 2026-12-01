import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { chatMessageCreateSchema } from "@/lib/validations";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";

async function authorizeConversationParticipant(
  conversationId: string,
  userId?: string,
  role?: string,
  guestBookingId?: string
) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, hostId: true, tenantId: true, bookingId: true },
  });

  if (!conversation) {
    return { allowed: false, status: 404, error: "Conversation not found" };
  }

  if (role === "admin") return { allowed: true, conversation };
  if (guestBookingId && conversation.bookingId === guestBookingId) {
    return { allowed: true, conversation };
  }
  if (userId && (conversation.hostId === userId || conversation.tenantId === userId)) {
    return { allowed: true, conversation };
  }

  return {
    allowed: false,
    status: 403,
    error: "Forbidden. You are not a participant in this conversation.",
  };
}

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");

    if (!conversationId) {
      return NextResponse.json(
        { error: "conversationId query param is required" },
        { status: 400 }
      );
    }

    const currentUserId = user?.userId || guest?.tenantId;
    const access = await authorizeConversationParticipant(
      conversationId,
      currentUserId,
      user?.role,
      guest?.bookingId
    );
    if (!access.allowed) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      include: {
        sender: {
          select: {
            id: true,
            role: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
      },
    });

    if (currentUserId) {
      await prisma.message.updateMany({
        where: {
          conversationId,
          senderId: { not: currentUserId },
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });
    }

    return NextResponse.json({ messages });
  } catch (err) {
    console.error("Messages GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const senderId = user?.userId || guest?.tenantId;
    if (!senderId) {
      return NextResponse.json({ error: "Sender identification missing" }, { status: 400 });
    }

    const limit = await checkRateLimit(`chat:msg:${senderId}`, 40, 60);
    if (!limit.allowed) return rateLimitExceededResponse(limit.resetAt);

    const body = await req.json();
    const result = chatMessageCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { conversationId, content } = result.data;

    const access = await authorizeConversationParticipant(
      conversationId,
      senderId,
      user?.role,
      guest?.bookingId
    );
    if (!access.allowed) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.message.create({
        data: {
          conversationId,
          senderId,
          content,
        },
        include: {
          sender: {
            select: {
              id: true,
              profile: { select: { displayName: true, avatarUrl: true } },
            },
          },
        },
      });

      await tx.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date() },
      });

      return created;
    });

    return NextResponse.json({ success: true, message }, { status: 201 });
  } catch (err) {
    console.error("Message POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
