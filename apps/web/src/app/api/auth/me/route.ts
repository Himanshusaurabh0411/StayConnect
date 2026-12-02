import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { getCurrentUser, getCurrentGuest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const guest = await getCurrentGuest(req);

    if (!user && !guest) {
      return NextResponse.json({ authenticated: false, user: null, guest: null });
    }

    let userDetails = null;
    if (user) {
      userDetails = await prisma.user.findUnique({
        where: { id: user.userId },
        select: {
          id: true,
          phone: true,
          email: true,
          role: true,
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
      authenticated: true,
      user: userDetails,
      guest: bookingDetails,
    });
  } catch (err: any) {
    unstable_rethrow(err);
    console.error("Auth me error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
