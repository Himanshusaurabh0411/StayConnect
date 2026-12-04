import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import { getLocalSandboxState } from "@/lib/local-sandbox-store";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json({ authenticated: false, user: null, guest: null });
    }

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const sUser = user ? store.users.find((u) => u.id === user.userId && u.isActive) ?? null : null;
      return NextResponse.json({
        authenticated: Boolean(sUser),
        user: sUser
          ? {
              id: sUser.id,
              phone: sUser.phone,
              email: sUser.email,
              role: sUser.role,
              isPhoneVerified: sUser.isPhoneVerified,
              organization: sUser.organization ?? null,
              profile: sUser.profile,
            }
          : null,
        guest: null,
      });
    }

    let userDetails = null;
    if (user) {
      const found = await prisma.user.findUnique({
        where: { id: user.userId },
        select: {
          id: true,
          phone: true,
          email: true,
          role: true,
          isActive: true,
          isPhoneVerified: true,
          organization: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          profile: true,
        },
      });
      userDetails = found && found.isActive ? found : null;
    }

    let bookingDetails = null;
    if (guest) {
      bookingDetails = await prisma.booking.findUnique({
        where: { id: guest.bookingId },
        include: {
          property: { select: { id: true, name: true, locality: true, city: true } },
          room: true,
          bed: true,
        },
      });
    }

    return NextResponse.json({
      authenticated: Boolean(userDetails || bookingDetails),
      user: userDetails,
      guest: bookingDetails,
    });
  } catch (err: any) {
    unstable_rethrow(err);
    console.error("Auth me error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
