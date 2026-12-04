import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import {
  generateSandboxId,
  getLocalSandboxState,
  saveLocalSandboxState,
} from "@/lib/local-sandbox-store";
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

    const { identifier, phone, email, password, otp, role, displayName } = result.data;
    const rawIdentifier = (identifier || email || phone || "").trim();
    const isEmailLogin = rawIdentifier.includes("@");
    const cleanEmail = isEmailLogin ? rawIdentifier.toLowerCase() : null;
    const normalizedPhone = isEmailLogin ? "" : normalizeIndianPhone(rawIdentifier);

    if (!isEmailLogin) {
      const digits = rawIdentifier.replace(/\D/g, "").slice(-10);
      if (digits.length !== 10) {
        return NextResponse.json(
          { error: "Enter a valid 10-digit Indian mobile number or email address." },
          { status: 400 }
        );
      }
    }

    const limitKey = cleanEmail || normalizedPhone;
    const ipLimit = await checkRateLimit(`auth:login:${ip}:${limitKey}`, 10, 900);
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

    if (otp && isEmailLogin) {
      return NextResponse.json(
        { error: "OTP login requires your 10-digit mobile number." },
        { status: 400 }
      );
    }

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      let sUser = cleanEmail
        ? store.users.find((u) => (u.email || "").toLowerCase() === cleanEmail)
        : store.users.find((u) => u.phone === normalizedPhone);

      if (otp) {
        const nowMs = Date.now();
        const challenge = store.otpCodes.find(
          (c) =>
            c.phone === normalizedPhone &&
            !c.consumedAt &&
            new Date(c.expiresAt).getTime() > nowMs
        );
        if (!challenge || challenge.attempts >= 5) {
          return NextResponse.json(
            { error: "Invalid or expired OTP challenge. Request a fresh OTP." },
            { status: 401 }
          );
        }
        if (hashOtp(normalizedPhone, otp) !== challenge.codeHash) {
          challenge.attempts += 1;
          saveLocalSandboxState(store);
          return NextResponse.json({ error: "Incorrect OTP." }, { status: 401 });
        }
        challenge.consumedAt = new Date().toISOString();

        if (!sUser) {
          const assignedRole = role === "owner" ? "owner" : "student";
          sUser = {
            id: generateSandboxId("user"),
            phone: normalizedPhone,
            email: null,
            role: assignedRole,
            passwordHash: null,
            organizationId: null,
            tokenVersion: 1,
            isPhoneVerified: true,
            isEmailVerified: false,
            isActive: true,
            lastLoginAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            organization: null,
            profile: {
              displayName:
                displayName ||
                (assignedRole === "owner" ? "Property Host" : "Verified Student"),
              city: null,
              occupation: assignedRole === "owner" ? "host" : "student",
              collegeName: null,
              workplaceName: null,
            },
            _count: { properties: 0, bookings: 0 },
          };
          store.users.unshift(sUser);
        }
      } else if (password) {
        if (!sUser || !sUser.passwordHash) {
          return NextResponse.json(
            { error: "Invalid credentials. Use Number + OTP sign-in or reset password." },
            { status: 401 }
          );
        }
        const validPassword = await bcrypt.compare(password, sUser.passwordHash);
        if (!validPassword) {
          return NextResponse.json({ error: "Invalid mobile/email or password." }, { status: 401 });
        }
      }

      if (!sUser || !sUser.isActive) {
        return NextResponse.json(
          { error: "Account inactive or unavailable." },
          { status: 403 }
        );
      }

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
        action: "AUTH_LOGIN_SUCCESS",
        entityType: "User",
        entityId: sUser.id,
        ipAddress: ip,
        metadata: { method: otp ? "otp" : "password", role: sUser.role },
      });

      const res = NextResponse.json({
        success: true,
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

    let user = cleanEmail
      ? await prisma.user.findUnique({
          where: { email: cleanEmail },
          include: { profile: true },
        })
      : await prisma.user.findUnique({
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
          { error: "Invalid credentials. Use Number + OTP sign-in if you have not set a password." },
          { status: 401 }
        );
      }

      const validPassword = await bcrypt.compare(password, user.passwordHash);
      if (!validPassword) {
        return NextResponse.json({ error: "Invalid mobile/email or password." }, { status: 401 });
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
        email: user.email,
        role: user.role,
        displayName: user.profile?.displayName,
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
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
