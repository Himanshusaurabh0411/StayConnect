import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { rentalAgreementSignSchema } from "@/lib/validations";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;

    const agreement = await prisma.rentalAgreement.findFirst({
      where: {
        OR: [{ bookingId }, { booking: { bookingCode: bookingId } }],
      },
      include: {
        property: true,
        booking: {
          include: {
            tenant: { select: { phone: true, profile: true } },
          },
        },
      },
    });

    if (!agreement) {
      return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
    }

    return NextResponse.json({ agreement });
  } catch (err: any) {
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
    const user = await getCurrentUser();
    const guest = await getCurrentGuest();

    if (!user && !guest) {
      return NextResponse.json({ error: "Authentication required to sign agreement" }, { status: 401 });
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
    });

    if (!agreement) {
      return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
    }

    const updateData: any = {};
    if (signerRole === "tenant") {
      updateData.tenantSignedAt = new Date();
      updateData.tenantSignatureSvg = signatureSvg;
    } else {
      updateData.ownerSignedAt = new Date();
      updateData.ownerSignatureSvg = signatureSvg;
    }

    // If both have signed, mark executed
    const willBeExecuted =
      (signerRole === "tenant" && agreement.ownerSignedAt) ||
      (signerRole === "owner" && agreement.tenantSignedAt);

    if (willBeExecuted) {
      updateData.status = "executed";
      updateData.pdfUrl = `https://stayconnect.in/agreements/${agreement.eStampSerial}.pdf`;
    }

    const updated = await prisma.rentalAgreement.update({
      where: { id: agreement.id },
      data: updateData,
    });

    return NextResponse.json({ success: true, agreement: updated });
  } catch (err: any) {
    console.error("Agreement Sign POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
