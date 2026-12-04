import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import bcrypt from "bcryptjs";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import {
  generateSandboxId,
  getLocalSandboxState,
  saveLocalSandboxState,
} from "@/lib/local-sandbox-store";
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

    const {
      otp,
      role,
      mode,
      displayName,
      password,
      email,
      city,
      collegeName,
      organizationName,
    } = parsed.data;
    const normalizedPhone = normalizeIndianPhone(parsed.data.phone);
    const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : null;
    const hashedPassword =
      password && password.trim().length >= 6
        ? await bcrypt.hash(password.trim(), 12)
        : null;

    const ipLimit = await checkRateLimit(`otp:verify:ip:${ip}`, 20, 900);
    if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit.resetAt);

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

      if (hashOtp(normalizedPhone, otp) !== challenge.codeHash) {
        challenge.attempts += 1;
        saveLocalSandboxState(store);
        const remaining = MAX_OTP_ATTEMPTS - challenge.attempts;
        return NextResponse.json(
          {
            error:
              remaining > 0
                ? `Invalid verification code. ${remaining} attempt(s) remaining.`
                : "Too many failed attempts. Please request a new OTP.",
          },
          { status: 401 }
        );
      }

      challenge.consumedAt = new Date().toISOString();
      let sUser = store.users.find((u) => u.phone === normalizedPhone);

      if (!sUser) {
        const assignedRole = role === "owner" ? "owner" : "student";
        const newId = generateSandboxId("user");
        sUser = {
          id: newId,
          phone: normalizedPhone,
          email: cleanEmail,
          role: assignedRole,
          passwordHash: hashedPassword,
          organizationId: null,
          tokenVersion: 1,
          isPhoneVerified: true,
          isEmailVerified: false,
          isActive: true,
          lastLoginAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          organization:
            assignedRole === "owner" && organizationName?.trim()
              ? { id: generateSandboxId("org"), name: organizationName.trim(), slug: "host-org" }
              : null,
          profile: {
            displayName:
              displayName?.trim() ||
              (assignedRole === "owner" ? "Property Host" : "StayConnect Student"),
            city: city?.trim() || null,
            occupation: assignedRole === "owner" ? "host" : "student",
            collegeName: collegeName?.trim() || null,
            workplaceName: organizationName?.trim() || null,
          },
          _count: { properties: 0, bookings: 0 },
        };
        store.users.unshift(sUser);
      } else {
        sUser.isPhoneVerified = true;
        sUser.lastLoginAt = new Date().toISOString();
        if (
          sUser.role !== "admin" &&
          sUser.role !== "staff" &&
          role === "owner" &&
          (mode === "register" || challenge.purpose === "register")
        ) {
          sUser.role = "owner";
        }
        if (hashedPassword) sUser.passwordHash = hashedPassword;
        if (cleanEmail && !sUser.email) sUser.email = cleanEmail;
        if (displayName?.trim()) sUser.profile.displayName = displayName.trim();
      }

      saveLocalSandboxState(store);

      if (!sUser.isActive) {
        return NextResponse.json(
          { error: "Account has been suspended. Contact support." },
          { status: 403 }
        );
      }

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
        action: mode === "register" ? `AUTH_${sUser.role.toUpperCase()}_REGISTERED` : "AUTH_OTP_VERIFIED",
        entityType: "User",
        entityId: sUser.id,
        ipAddress: ip,
        metadata: { role: sUser.role, mode },
      });

      const res = NextResponse.json({
        success: true,
        user: {
          id: sUser.id,
          phone: sUser.phone,
          email: sUser.email,
          role: sUser.role,
          displayName: sUser.profile.displayName,
          city: sUser.profile.city,
          organizationName: sUser.organization?.name || sUser.profile.workplaceName || null,
          isPhoneVerified: sUser.isPhoneVerified,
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

    const submittedHash = hashOtp(normalizedPhone, otp);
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

    if (cleanEmail) {
      const emailOwner = await prisma.user.findUnique({
        where: { email: cleanEmail },
        select: { phone: true },
      });
      if (emailOwner && emailOwner.phone !== normalizedPhone) {
        return NextResponse.json(
          { error: "This email address is already registered to another account." },
          { status: 409 }
        );
      }
    }

    const user = await prisma.$transaction(async (tx) => {
      await tx.otpCode.update({
        where: { id: challenge.id },
        data: { consumedAt: new Date() },
      });

      let organizationId: string | null = null;
      if (role === "owner" && organizationName && organizationName.trim().length >= 2) {
        const baseSlug = organizationName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "");
        const slug = `${baseSlug || "host"}-${randomInt(1000, 9999)}`;
        const org = await tx.organization.create({
          data: {
            name: organizationName.trim(),
            slug,
          },
        });
        organizationId = org.id;
      }

      let existing = await tx.user.findUnique({
        where: { phone: normalizedPhone },
        include: { profile: true, organization: true },
      });

      const resolvedName =
        displayName?.trim() ||
        existing?.profile?.displayName ||
        (role === "owner" ? "Property Host" : "StayConnect Student");

      if (!existing) {
        const assignedRole = role === "owner" ? "owner" : "student";
        existing = await tx.user.create({
          data: {
            phone: normalizedPhone,
            email: cleanEmail,
            ...(hashedPassword ? { passwordHash: hashedPassword } : {}),
            role: assignedRole,
            organizationId,
            isPhoneVerified: true,
            lastLoginAt: new Date(),
            profile: {
              create: {
                displayName: resolvedName,
                occupation: assignedRole === "owner" ? "host" : "student",
                city: city?.trim() || null,
                collegeName: collegeName?.trim() || null,
                workplaceName: organizationName?.trim() || null,
              },
            },
          },
          include: { profile: true, organization: true },
        });
      } else {
        // Never allow demoting/modifying an existing admin; allow student -> owner upgrade during verified OTP registration
        const nextRole =
          existing.role === "admin" || existing.role === "staff"
            ? existing.role
            : role === "owner" && (mode === "register" || challenge.purpose === "register")
            ? "owner"
            : existing.role;

        existing = await tx.user.update({
          where: { id: existing.id },
          data: {
            isPhoneVerified: true,
            lastLoginAt: new Date(),
            role: nextRole,
            ...(hashedPassword ? { passwordHash: hashedPassword } : {}),
            ...(cleanEmail && !existing.email ? { email: cleanEmail } : {}),
            ...(organizationId && !existing.organizationId ? { organizationId } : {}),
            profile: existing.profile
              ? {
                  update: {
                    ...(displayName?.trim() ? { displayName: displayName.trim() } : {}),
                    ...(city?.trim() ? { city: city.trim() } : {}),
                    ...(collegeName?.trim() ? { collegeName: collegeName.trim() } : {}),
                    ...(organizationName?.trim() ? { workplaceName: organizationName.trim() } : {}),
                    ...(nextRole === "owner" ? { occupation: "host" } : {}),
                  },
                }
              : {
                  create: {
                    displayName: resolvedName,
                    occupation: nextRole === "owner" ? "host" : "student",
                    city: city?.trim() || null,
                    collegeName: collegeName?.trim() || null,
                    workplaceName: organizationName?.trim() || null,
                  },
                },
          },
          include: { profile: true, organization: true },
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
      action:
        mode === "register"
          ? `AUTH_${user.role.toUpperCase()}_REGISTERED`
          : "AUTH_OTP_VERIFIED",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
      metadata: { role: user.role, mode },
    });

    const res = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        role: user.role,
        displayName: user.profile?.displayName,
        city: user.profile?.city,
        organizationName: user.organization?.name || user.profile?.workplaceName || null,
        isPhoneVerified: user.isPhoneVerified,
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
    console.error("Verify OTP error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
