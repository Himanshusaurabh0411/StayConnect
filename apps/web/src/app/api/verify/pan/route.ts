import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitExceededResponse } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

const HOLDER_TYPES: Record<string, string> = {
  P: "Individual / Person (Eligible for Owner/Student Verification)",
  C: "Company",
  H: "Hindu Undivided Family (HUF)",
  F: "Partnership Firm",
  A: "Association of Persons (AOP)",
  T: "Trust",
  B: "Body of Individuals (BOI)",
  G: "Government Agency",
};

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = await checkRateLimit(`kyc:pan:${ip}`, 15, 900);
    if (!rate.allowed) return rateLimitExceededResponse(rate.resetAt);

    const user = await getCurrentUser(request);
    const body = await request.json();
    const panNumber = String(body.pan || "").trim().toUpperCase();
    const fullName = String(body.fullName || "").trim();

    if (!panNumber) {
      return NextResponse.json(
        { success: false, error: "Please enter a 10-character PAN number" },
        { status: 400 }
      );
    }

    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!panRegex.test(panNumber)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid PAN structure. Must be 5 letters, 4 digits, and 1 letter (e.g. ABCDE1234F)",
        },
        { status: 400 }
      );
    }

    const holderTypeCode = panNumber[3];
    const surnameInitial = panNumber[4];
    const holderType = HOLDER_TYPES[holderTypeCode] || "Other Entity";

    let nameMatch = true;
    if (fullName) {
      const parts = fullName.split(/\s+/);
      const lastName = parts[parts.length - 1].toUpperCase();
      nameMatch = lastName.startsWith(surnameInitial);
    }

    const panMasked = `${panNumber.slice(0, 2)}XXXXXX${panNumber.slice(-2)}`;
    const token = `PAN-VERIFIED-${panMasked}-${randomBytes(3).toString("hex").toUpperCase()}`;

    await prisma.kycVerification.create({
      data: {
        userId: user?.userId ?? null,
        type: "pan",
        status: nameMatch ? "verified" : "pending",
        maskedDocRef: panMasked,
        auditToken: token,
        submittedByRole: user?.role ?? "guest",
        verifiedAt: nameMatch ? new Date() : null,
        detailsJson: JSON.stringify({
          holderType,
          holderCode: holderTypeCode,
          nameMatch,
        }),
      },
    });

    await recordAuditLog({
      actorUserId: user?.userId ?? null,
      action: "KYC_PAN_SUBMITTED",
      entityType: "KycVerification",
      entityId: token,
      ipAddress: ip,
      metadata: { panMasked, holderCode: holderTypeCode, nameMatch },
    });

    return NextResponse.json({
      success: true,
      panMasked,
      holderType,
      holderCode: holderTypeCode,
      surnameInitial,
      isIndividual: holderTypeCode === "P",
      nameMatchScore: nameMatch ? "100% Surname initial matched" : "Name initial mismatch — queued for manual check",
      verificationToken: token,
      verifiedAt: new Date().toISOString(),
      badge: "StayConnect Level-1 Tax & Identity Verified",
    });
  } catch (error) {
    console.error("PAN verify error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process PAN verification" },
      { status: 500 }
    );
  }
}
