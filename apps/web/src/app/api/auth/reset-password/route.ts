import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import { getLocalSandboxState, saveLocalSandboxState } from "@/lib/local-sandbox-store";
import { hashOtp, normalizeIndianPhone, signUserToken } from "@/lib/auth";
import { passwordResetSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp, rateLimitExceededResponse } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const body = await req.json();
    const parsed = passwordResetSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { otp, newPassword } = parsed.data;
    const normalizedPhone = normalizeIndianPhone(parsed.data.phone);

    const ipLimit = await checkRateLimit(`auth:reset:${ip}:${normalizedPhone}`, 8, 900);
    if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit.resetAt);

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const nowMs = Date.now();
      const challenge = store.otpCodes.find(
        (c) =>
          c.phone === normalizedPhone &&
          !c.consumedAt &&
          new Date(c.expiresAt).getTime() > nowMs
      );

      if (!challenge || challenge.attempts >= 5) {
        return NextResponse.json(
          { error: "OTP expired or invalid. Request a fresh code first." },
          { status: 400 }
        );
      }

      if (hashOtp(normalizedPhone, otp) !== challenge.codeHash) {
        challenge.attempts += 1;
        saveLocalSandboxState(store);
        return NextResponse.json({ error: "Incorrect OTP code." }, { status: 401 });
      }

      const sUser = store.users.find((u) => u.phone === normalizedPhone);
      if (!sUser || !sUser.isActive) {
        return NextResponse.json(
          { error: "No active account found for this mobile number." },
          { status: 404 }
        );
      }

      challenge.consumedAt = new Date().toISOString();
      sUser.passwordHash = hashedPassword;
      sUser.tokenVersion += 1;
      sUser.isPhoneVerified = true;
      sUser.lastLoginAt = new Date().toISOString();
      saveLocalSandboxState(store);

      const token = await signUserToken({
        userId: sUser.id,
        role: sUser.role,
        organizationId: sUser.organizationId,
        phone: sUser.phone,
        email: sUser.email,
        tokenVersion: sUser.tokenVersion,
      });

      await recordAuditLog({
        actorUserId: sUser.id,
        action: "AUTH_PASSWORD_RESET",
        entityType: "User",
        entityId: sUser.id,
        ipAddress: ip,
      });

      const res = NextResponse.json({
        success: true,
        message: "Password updated and signed in.",
        user: {
          id: sUser.id,
          phone: sUser.phone,
          email: sUser.email,
          role: sUser.role,
          displayName: sUser.profile.displayName,
        },
      });

      res.cookies.set("stayconnect_session", token, {
        httpOnly: true,
        secure: isHttps,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
      });

      return res;
    }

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
        { error: "OTP expired or invalid. Request a fresh code first." },
        { status: 400 }
      );
    }

    if (hashOtp(normalizedPhone, otp) !== challenge.codeHash) {
      await prisma.otpCode.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ error: "Incorrect OTP code." }, { status: 401 });
    }

    const existing = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
      include: { profile: true },
    });

    if (!existing || !existing.isActive) {
      return NextResponse.json(
        { error: "No active account found for this mobile number." },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.otpCode.update({
        where: { id: challenge.id },
        data: { consumedAt: new Date() },
      });

      return tx.user.update({
        where: { id: existing.id },
        data: {
          passwordHash: hashedPassword,
          tokenVersion: { increment: 1 },
          isPhoneVerified: true,
          lastLoginAt: new Date(),
        },
        include: { profile: true },
      });
    });

    const token = await signUserToken({
      userId: updated.id,
      role: updated.role as "admin" | "owner" | "staff" | "student",
      organizationId: updated.organizationId,
      phone: updated.phone,
      email: updated.email,
      tokenVersion: updated.tokenVersion,
    });

    await recordAuditLog({
      actorUserId: updated.id,
      action: "AUTH_PASSWORD_RESET",
      entityType: "User",
      entityId: updated.id,
      ipAddress: ip,
    });

    const res = NextResponse.json({
      success: true,
      message: "Password updated and signed in.",
      user: {
        id: updated.id,
        phone: updated.phone,
        email: updated.email,
        role: updated.role,
        displayName: updated.profile?.displayName,
      },
    });

    res.cookies.set("stayconnect_session", token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return res;
  } catch (err) {
    console.error("Password reset error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
