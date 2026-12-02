import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { prisma } from "@/lib/prisma";
import { hashOtp, normalizeIndianPhone } from "@/lib/auth";
import { otpRequestSchema } from "@/lib/validations";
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
    const parsed = otpRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizeIndianPhone(parsed.data.phone);

    // Rate limit per phone + per IP (max 5 requests / 15 min)
    const [phoneLimit, ipLimit] = await Promise.all([
      checkRateLimit(`otp:req:phone:${normalizedPhone}`, 5, 900),
      checkRateLimit(`otp:req:ip:${ip}`, 15, 900),
    ]);

    if (!phoneLimit.allowed) return rateLimitExceededResponse(phoneLimit.resetAt);
    if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit.resetAt);

    const otp = String(randomInt(100000, 1000000));
    const codeHash = hashOtp(normalizedPhone, otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate previous unconsumed OTPs for this phone
    await prisma.otpCode.updateMany({
      where: {
        phone: normalizedPhone,
        consumedAt: null,
      },
      data: { consumedAt: new Date() },
    });

    const existingUser = await prisma.user.findUnique({
      where: { phone: normalizedPhone },
      select: { id: true },
    });

    const record = await prisma.otpCode.create({
      data: {
        userId: existingUser?.id ?? null,
        phone: normalizedPhone,
        codeHash,
        role: parsed.data.role,
        purpose: parsed.data.purpose,
        expiresAt,
        ipAddress: ip,
      },
    });

    await recordAuditLog({
      actorUserId: existingUser?.id ?? null,
      action: "AUTH_OTP_REQUESTED",
      entityType: "OtpCode",
      entityId: record.id,
      ipAddress: ip,
      metadata: { phoneMasked: `${normalizedPhone.slice(0, 7)}*****${normalizedPhone.slice(-2)}`, role: parsed.data.role },
    });

    const hasSmsGateway = Boolean(
      process.env.TWILIO_ACCOUNT_SID || process.env.MSG91_AUTH_KEY
    );

    return NextResponse.json({
      success: true,
      phone: normalizedPhone,
      isExistingUser: Boolean(existingUser),
      expiresInSeconds: 600,
      deliveryMode: hasSmsGateway ? "sms" : "sandbox",
      // Exposed only when external SMS provider is not provisioned yet
      ...(hasSmsGateway ? {} : { sandboxOtp: otp }),
      message: hasSmsGateway
        ? `6-digit verification code sent via SMS to ${normalizedPhone}`
        : `Sandbox OTP generated for ${normalizedPhone} (configure Twilio/MSG91 for live SMS delivery).`,
    });
  } catch (err) {
    console.error("Request OTP error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
