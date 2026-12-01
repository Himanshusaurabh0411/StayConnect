import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashOtp, normalizeIndianPhone, signUserToken } from "@/lib/auth";
import { otpVerifySchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

const MAX_OTP_ATTEMPTS = 5;

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const body = await req.json();
    const parsed = otpVerifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizeIndianPhone(parsed.data.phone);
    const ipLimit = await checkRateLimit(`otp:verify:ip:${ip}`, 20, 900);
    if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit.resetAt);

    const challenge = await prisma.otpCode.findFirst({
      where: {
        phone: normalizedPhone,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!challenge) {
      return NextResponse.json(
        { error: "OTP expired or not requested. Please request a new code." },
        { status: 400 }
      );
    }

    if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
      return NextResponse.json(
        { error: "Maximum OTP verification attempts exceeded. Please request a new OTP." },
        { status: 429 }
      );
    }

    const submittedHash = hashOtp(normalizedPhone, parsed.data.otp);
    if (submittedHash !== challenge.codeHash) {
      await prisma.otpCode.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });

      const remainingAttempts = MAX_OTP_ATTEMPTS - (challenge.attempts + 1);
      return NextResponse.json(
        {
          error:
            remainingAttempts > 0
              ? `Invalid verification code. ${remainingAttempts} attempt(s) remaining.`
              : "Too many failed attempts. Please request a new OTP.",
        },
        { status: 401 }
      );
    }

    // Consume OTP & upsert user inside transaction
    const user = await prisma.$transaction(async (tx) => {
      await tx.otpCode.update({
        where: { id: challenge.id },
        data: { consumedAt: new Date() },
      });

      let existing = await tx.user.findUnique({
        where: { phone: normalizedPhone },
        include: { profile: true },
      });

      if (!existing) {
        const assignedRole = parsed.data.role === "owner" ? "owner" : "student";
        existing = await tx.user.create({
          data: {
            phone: normalizedPhone,
            role: assignedRole,
            isPhoneVerified: true,
            lastLoginAt: new Date(),
            profile: {
              create: {
                displayName:
                  parsed.data.displayName ||
                  (assignedRole === "owner" ? "Property Host" : "StayConnect Student"),
                occupation: assignedRole === "owner" ? "host" : "student",
              },
            },
          },
          include: { profile: true },
        });
      } else {
        existing = await tx.user.update({
          where: { id: existing.id },
          data: {
            isPhoneVerified: true,
            lastLoginAt: new Date(),
          },
          include: { profile: true },
        });
      }

      return existing;
    });

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Account has been suspended. Contact support." },
        { status: 403 }
      );
    }

    const token = await signUserToken({
      userId: user.id,
      role: user.role as "admin" | "owner" | "staff" | "student",
      organizationId: user.organizationId,
      phone: user.phone,
      email: user.email,
      tokenVersion: user.tokenVersion,
    });

    await recordAuditLog({
      actorUserId: user.id,
      action: "AUTH_OTP_VERIFIED",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
      metadata: { role: user.role },
    });

    const res = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        role: user.role,
        displayName: user.profile?.displayName,
        isPhoneVerified: user.isPhoneVerified,
      },
    });

    res.cookies.set("stayconnect_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return res;
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
