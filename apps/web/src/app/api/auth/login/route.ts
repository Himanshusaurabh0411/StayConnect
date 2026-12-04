import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { hashOtp, normalizeIndianPhone, signUserToken } from "@/lib/auth";
import { userLoginSchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const body = await req.json();
    const result = userLoginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { password, otp, role, displayName } = result.data;
    const normalizedPhone = normalizeIndianPhone(result.data.phone);

    const ipLimit = await checkRateLimit(`auth:login:${ip}:${normalizedPhone}`, 10, 900);
    if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit.resetAt);

    if (!password && !otp) {
      return NextResponse.json(
        {
          error:
            "Authentication proof required. Request an OTP via /api/auth/request-otp or provide a valid password.",
        },
        { status: 400 }
      );
    }

    let user = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
      include: { profile: true },
    });

    if (otp) {
      const challenge = await prisma.otpCode.findFirst({
        where: {
          phone: normalizedPhone,
          consumedAt: null,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
      });

      if (!challenge || challenge.attempts >= 5) {
        return NextResponse.json(
          { error: "Invalid or expired OTP challenge. Request a fresh OTP." },
          { status: 401 }
        );
      }

      if (hashOtp(normalizedPhone, otp) !== challenge.codeHash) {
        await prisma.otpCode.update({
          where: { id: challenge.id },
          data: { attempts: { increment: 1 } },
        });
        return NextResponse.json({ error: "Incorrect OTP." }, { status: 401 });
      }

      await prisma.otpCode.update({
        where: { id: challenge.id },
        data: { consumedAt: new Date() },
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            phone: normalizedPhone,
            role: role === "owner" ? "owner" : "student",
            isPhoneVerified: true,
            lastLoginAt: new Date(),
            profile: {
              create: {
                displayName:
                  displayName ||
                  (role === "owner" ? "Property Host" : "Verified Student"),
                occupation: role === "owner" ? "host" : "student",
              },
            },
          },
          include: { profile: true },
        });
      }
    } else if (password) {
      if (!user || !user.passwordHash) {
        return NextResponse.json(
          { error: "Invalid credentials. Use OTP sign-in if you have not set a password." },
          { status: 401 }
        );
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);
      if (!validPassword) {
        return NextResponse.json({ error: "Invalid phone or password." }, { status: 401 });
      }
    }

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Account inactive or unavailable." },
        { status: 403 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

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
      action: "AUTH_LOGIN_SUCCESS",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
      metadata: { method: otp ? "otp" : "password", role: user.role },
    });

    const res = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        role: user.role,
        displayName: user.profile?.displayName,
      },
    });

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    res.cookies.set("stayconnect_session", token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
