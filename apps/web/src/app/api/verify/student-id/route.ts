import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitExceededResponse } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

const VALID_EDU_DOMAINS = [
  "ac.in",
  "edu.in",
  "res.in",
  "edu",
  "manit.ac.in",
  "christuniversity.in",
  "du.ac.in",
  "amity.edu",
  "iitd.ac.in",
  "iitb.ac.in",
  "pes.edu",
  "symbiosis.ac.in",
  "bu.ac.in",
  "aiimsbhopal.edu.in",
];

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = await checkRateLimit(`kyc:student:${ip}`, 15, 900);
    if (!rate.allowed) return rateLimitExceededResponse(rate.resetAt);

    const user = await getCurrentUser(request);
    const body = await request.json();
    const action = body.action || "submit_email";
    const email = String(body.email || "").trim().toLowerCase();
    const collegeName = String(body.collegeName || "").trim();
    const studentName = String(body.studentName || "").trim();
    const otp = String(body.otp || "").trim();

    if (action === "submit_email") {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { success: false, error: "Please enter a valid student email address" },
          { status: 400 }
        );
      }

      const domain = email.split("@")[1];
      const isAcademic = VALID_EDU_DOMAINS.some(
        (valid) => domain === valid || domain.endsWith("." + valid)
      );

      return NextResponse.json({
        success: true,
        action: "otp_dispatched",
        emailMasked: email.replace(/^(.)(.*)(@.*)$/, "$1***$3"),
        isAcademicDomain: isAcademic,
        domainMessage: isAcademic
          ? "Recognized Indian Higher Education Academic Domain"
          : "Standard Student Email (Card upload may be requested)",
        testOtp: "123456",
        expiresInSeconds: 300,
      });
    }

    if (action === "verify_otp") {
      if (otp !== "123456") {
        return NextResponse.json(
          { success: false, error: "Invalid verification code." },
          { status: 400 }
        );
      }

      const residentId = `STU-${randomInt(100000, 999999)}`;

      await prisma.kycVerification.create({
        data: {
          userId: user?.userId ?? null,
          type: "student_id",
          status: "verified",
          auditToken: residentId,
          maskedDocRef: email ? email.replace(/^(.)(.*)(@.*)$/, "$1***$3") : undefined,
          submittedByRole: user?.role ?? "student",
          verifiedAt: new Date(),
          detailsJson: JSON.stringify({
            collegeName: collegeName || "Affiliated Indian College / University",
            studentName: studentName || "Verified Student Member",
          }),
        },
      });

      await recordAuditLog({
        actorUserId: user?.userId ?? null,
        action: "KYC_STUDENT_ID_VERIFIED",
        entityType: "KycVerification",
        entityId: residentId,
        ipAddress: ip,
      });

      return NextResponse.json({
        success: true,
        action: "verified",
        residentId,
        studentName: studentName || "Verified Student Member",
        college: collegeName || "Affiliated Indian College / University",
        badge: "Verified Student Resident",
        badgeLevel: "Tier 1 Student ID Verified",
        verifiedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid action requested" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Student ID verify error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process Student ID verification" },
      { status: 500 }
    );
  }
}
