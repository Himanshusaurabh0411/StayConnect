import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { roommateConnectSchema, roommateRespondSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp, rateLimitExceededResponse } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const userId = auth.user.userId;

    const connections = await prisma.roommateConnection.findMany({
      where: {
        OR: [{ requesterId: userId }, { recipientId: userId }],
      },
      orderBy: { updatedAt: "desc" },
      include: {
        requester: {
          select: {
            id: true,
            phone: true,
            profile: { select: { displayName: true, avatarUrl: true, occupation: true, city: true } },
          },
        },
        recipient: {
          select: {
            id: true,
            phone: true,
            profile: { select: { displayName: true, avatarUrl: true, occupation: true, city: true } },
          },
        },
      },
    });

    // Strict privacy: phone numbers are masked until mutual status === "accepted"
    const formatted = connections.map((c) => {
      const isAccepted = c.status === "accepted";
      return {
        id: c.id,
        status: c.status,
        message: c.message,
        createdAt: c.createdAt,
        respondedAt: c.respondedAt,
        direction: c.requesterId === userId ? "sent" : "incoming",
        requester: {
          id: c.requester.id,
          profile: c.requester.profile,
          phone: isAccepted ? c.requester.phone : null,
        },
        recipient: {
          id: c.recipient.id,
          profile: c.recipient.profile,
          phone: isAccepted ? c.recipient.phone : null,
        },
      };
    });

    return NextResponse.json({ connections: formatted, count: formatted.length });
  } catch (err) {
    console.error("Roommate connections GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const rate = await checkRateLimit(`rm:connect:${auth.user.userId}`, 20, 3600);
    if (!rate.allowed) return rateLimitExceededResponse(rate.resetAt);

    const body = await req.json();
    const parsed = roommateConnectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    if (parsed.data.recipientUserId === auth.user.userId) {
      return NextResponse.json(
        { error: "Cannot send roommate connection request to yourself." },
        { status: 400 }
      );
    }

    const recipient = await prisma.user.findUnique({
      where: { id: parsed.data.recipientUserId },
      select: { id: true, isActive: true },
    });

    if (!recipient || !recipient.isActive) {
      return NextResponse.json({ error: "Recipient user not found" }, { status: 404 });
    }

    const existing = await prisma.roommateConnection.findFirst({
      where: {
        OR: [
          { requesterId: auth.user.userId, recipientId: recipient.id },
          { requesterId: recipient.id, recipientId: auth.user.userId },
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A roommate connection request already exists between you two." },
        { status: 409 }
      );
    }

    const connection = await prisma.roommateConnection.create({
      data: {
        requesterId: auth.user.userId,
        recipientId: recipient.id,
        message: parsed.data.message,
        status: "pending",
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "ROOMMATE_CONNECTION_REQUESTED",
      entityType: "RoommateConnection",
      entityId: connection.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, connection }, { status: 201 });
  } catch (err) {
    console.error("Roommate connect POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Connection id query param is required" }, { status: 400 });
    }

    const body = await req.json();
    const parsed = roommateRespondSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const connection = await prisma.roommateConnection.findUnique({ where: { id } });
    if (!connection) {
      return NextResponse.json({ error: "Connection request not found" }, { status: 404 });
    }

    if (connection.recipientId !== auth.user.userId) {
      return NextResponse.json(
        { error: "Forbidden. Only the recipient can respond to this connection request." },
        { status: 403 }
      );
    }

    const updated = await prisma.roommateConnection.update({
      where: { id },
      data: {
        status: parsed.data.action,
        respondedAt: new Date(),
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: `ROOMMATE_CONNECTION_${parsed.data.action.toUpperCase()}`,
      entityType: "RoommateConnection",
      entityId: id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, connection: updated });
  } catch (err) {
    console.error("Roommate respond PATCH error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
