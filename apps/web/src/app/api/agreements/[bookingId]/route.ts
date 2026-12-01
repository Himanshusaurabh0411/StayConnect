import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { rentalAgreementSignSchema } from "@/lib/validations";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json(
        { error: "Authentication required to view rental agreement" },
        { status: 401 }
      );
    }

    const agreement = await prisma.rentalAgreement.findFirst({
      where: {
        OR: [{ bookingId }, { booking: { bookingCode: bookingId } }],
      },
      include: {
        property: true,
        booking: {
          include: {
            tenant: { select: { id: true, phone: true, profile: true } },
          },
        },
      },
    });

    if (!agreement) {
      return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
    }

    const isOwner = agreement.property.ownerId === user?.userId;
    const isAdmin = user?.role === "admin";
    const isTenant = agreement.booking.tenantId === user?.userId;
    const isGuest = guest?.bookingId === agreement.bookingId;

    if (!isOwner && !isAdmin && !isTenant && !isGuest) {
      return NextResponse.json(
        { error: "Forbidden. Unauthorized access to tenancy agreement." },
        { status: 403 }
      );
    }

    return NextResponse.json({ agreement });
  } catch (err) {
    console.error("Agreement GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json(
        { error: "Authentication required to sign agreement" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const result = rentalAgreementSignSchema.safeParse({ ...body, bookingId });
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { signerRole, signatureSvg } = result.data;

    const agreement = await prisma.rentalAgreement.findFirst({
      where: {
        OR: [{ bookingId }, { booking: { bookingCode: bookingId } }],
      },
      include: {
        property: { select: { ownerId: true } },
        booking: { select: { tenantId: true } },
      },
    });

    if (!agreement) {
      return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
    }

    const isOwner = agreement.property.ownerId === user?.userId;
    const isAdmin = user?.role === "admin";
    const isTenant =
      agreement.booking.tenantId === user?.userId ||
      guest?.bookingId === agreement.bookingId;

    if (signerRole === "tenant" && !isTenant && !isAdmin) {
      return NextResponse.json(
        { error: "Forbidden. Only the booking tenant can apply the tenant signature." },
        { status: 403 }
      );
    }

    if (signerRole === "owner" && !isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "Forbidden. Only the property owner can apply the owner signature." },
        { status: 403 }
      );
    }

    const updateData: Record<string, any> = {};
    if (signerRole === "tenant") {
      updateData.tenantSignedAt = new Date();
      updateData.tenantSignatureSvg = signatureSvg;
    } else {
      updateData.ownerSignedAt = new Date();
      updateData.ownerSignatureSvg = signatureSvg;
    }

    const willBeExecuted =
      (signerRole === "tenant" && Boolean(agreement.ownerSignedAt)) ||
      (signerRole === "owner" && Boolean(agreement.tenantSignedAt));

    if (willBeExecuted) {
      updateData.status = "executed";
      updateData.pdfUrl = `/api/agreements/${agreement.bookingId}`;
    }

    const updated = await prisma.rentalAgreement.update({
      where: { id: agreement.id },
      data: updateData,
    });

    await recordAuditLog({
      actorUserId: user?.userId ?? agreement.booking.tenantId,
      action: "AGREEMENT_SIGNED",
      entityType: "RentalAgreement",
      entityId: agreement.id,
      ipAddress: getClientIp(req),
      metadata: { signerRole, status: updated.status },
    });

    return NextResponse.json({ success: true, agreement: updated });
  } catch (err) {
    console.error("Agreement Sign POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
