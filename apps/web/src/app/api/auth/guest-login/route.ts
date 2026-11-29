import { NextRequest, NextResponse } from "next/server";
import { authenticateGuestByBooking } from "@/lib/auth";
import { guestLoginSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = guestLoginSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { bookingCode, phone } = result.data;
    const auth = await authenticateGuestByBooking(bookingCode, phone);

    if (auth.error || !auth.token || !auth.booking) {
      return NextResponse.json({ error: auth.error || "Authentication failed" }, { status: 401 });
    }

    const res = NextResponse.json({
      success: true,
      guest: {
        bookingId: auth.booking.id,
        bookingCode: auth.booking.bookingCode,
        propertyName: auth.booking.property.name,
        guestName: auth.booking.guestName,
        guestPhone: auth.booking.guestPhone,
        status: auth.booking.status,
        moveInDate: auth.booking.moveInDate,
        moveOutDate: auth.booking.moveOutDate,
      },
    });

    res.cookies.set("stayconnect_guest_session", auth.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    });

    return res;
  } catch (err: any) {
    console.error("Guest login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
