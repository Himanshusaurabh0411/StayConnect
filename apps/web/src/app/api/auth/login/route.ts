import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signUserToken } from "@/lib/auth";
import { userLoginSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = userLoginSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { phone, role } = result.data;

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { phone },
      include: { profile: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          role,
          isPhoneVerified: true,
          profile: {
            create: {
              displayName: role === "owner" ? "Property Host" : "Verified Student",
              occupation: role === "owner" ? "host" : "student",
            },
          },
        },
        include: { profile: true },
      });
    }

    // Sign JWT token
    const token = await signUserToken({
      userId: user.id,
      role: user.role as any,
      organizationId: user.organizationId,
      phone: user.phone,
      email: user.email,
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

    // Set secure HTTP-only cookie
    res.cookies.set("stayconnect_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return res;
  } catch (err: any) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
