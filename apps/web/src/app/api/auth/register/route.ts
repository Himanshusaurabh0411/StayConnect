import { NextRequest, NextResponse } from "next/server";
import { registerWithOtpSchema } from "@/lib/validations";
import { POST as verifyOtpPost } from "../verify-otp/route";

/**
 * Dedicated Registration Endpoint (Number + OTP Verification + Profile & Owner Organization Setup).
 * Validates required signup fields strictly before delegating OTP consumption and cookie issuance.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerWithOtpSchema.safeParse({
      ...body,
      mode: "register",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const clonedReq = new NextRequest(req.url, {
      method: "POST",
      headers: req.headers,
      body: JSON.stringify(parsed.data),
    });

    return verifyOtpPost(clonedReq);
  } catch (err) {
    console.error("Register API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
