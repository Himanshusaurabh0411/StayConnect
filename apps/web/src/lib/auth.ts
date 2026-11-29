import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "./prisma";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "stayconnect_dev_secret_key_minimum_32_characters_for_hmac_sha256"
);

export interface UserSessionPayload {
  userId: string;
  role: "admin" | "owner" | "staff" | "student";
  organizationId?: string | null;
  phone: string;
  email?: string | null;
}

export interface GuestSessionPayload {
  bookingId: string;
  bookingCode: string;
  propertyId: string;
  tenantId: string;
  guestName: string;
  guestPhone: string;
}

// ── Token Signing ──
export async function signUserToken(payload: UserSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function signGuestToken(payload: GuestSessionPayload): Promise<string> {
  return new SignJWT({ ...payload, isGuest: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d") // Scoped to stay duration
    .sign(JWT_SECRET);
}

// ── Token Verification ──
export async function verifyUserToken(token: string): Promise<UserSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as UserSessionPayload;
  } catch {
    return null;
  }
}

export async function verifyGuestToken(token: string): Promise<GuestSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as GuestSessionPayload;
  } catch {
    return null;
  }
}

// ── Session Getters for Server Components & Route Handlers ──
export async function getCurrentUser(req?: NextRequest): Promise<UserSessionPayload | null> {
  let token = req?.cookies?.get("stayconnect_session")?.value;
  if (!token) {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get("stayconnect_session")?.value;
    } catch {
      return null;
    }
  }
  if (!token) return null;
  return verifyUserToken(token);
}

export async function getCurrentGuest(req?: NextRequest): Promise<GuestSessionPayload | null> {
  let token = req?.cookies?.get("stayconnect_guest_session")?.value;
  if (!token) {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get("stayconnect_guest_session")?.value;
    } catch {
      return null;
    }
  }
  if (!token) return null;
  return verifyGuestToken(token);
}

// ── Authorization Guards for API Routes ──
export async function requireAuth(req?: NextRequest) {
  let token = req?.cookies.get("stayconnect_session")?.value;
  if (!token) {
    const authHeader = req?.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }
  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get("stayconnect_session")?.value;
  }
  if (!token) {
    return { error: "Unauthorized. Please sign in.", status: 401, user: null };
  }
  const user = await verifyUserToken(token);
  if (!user) {
    return { error: "Invalid or expired session.", status: 401, user: null };
  }
  return { error: null, status: 200, user };
}

export async function requireHostOrStaff(req?: NextRequest) {
  const auth = await requireAuth(req);
  if (auth.error || !auth.user) return auth;
  if (auth.user.role !== "owner" && auth.user.role !== "staff" && auth.user.role !== "admin") {
    return { error: "Forbidden. Host or Staff privileges required.", status: 403, user: null };
  }
  return auth;
}

export async function requireAdmin(req?: NextRequest) {
  const auth = await requireAuth(req);
  if (auth.error || !auth.user) return auth;
  if (auth.user.role !== "admin") {
    return { error: "Forbidden. Admin privileges required.", status: 403, user: null };
  }
  return auth;
}

// ── Frictionless Guest Verification ──
// Allows guests to access their active booking via bookingCode + phone
export async function authenticateGuestByBooking(bookingCode: string, phone: string) {
  const booking = await prisma.booking.findUnique({
    where: { bookingCode },
    include: {
      property: true,
      tenant: true,
    },
  });

  if (!booking) {
    return { error: "Booking code not found.", booking: null, token: null };
  }

  // Normalize phone for comparison (match last 10 digits)
  const cleanInputPhone = phone.replace(/\D/g, "").slice(-10);
  const cleanGuestPhone = booking.guestPhone.replace(/\D/g, "").slice(-10);

  if (cleanInputPhone !== cleanGuestPhone) {
    return { error: "Phone number does not match this booking record.", booking: null, token: null };
  }

  const payload: GuestSessionPayload = {
    bookingId: booking.id,
    bookingCode: booking.bookingCode,
    propertyId: booking.propertyId,
    tenantId: booking.tenantId,
    guestName: booking.guestName,
    guestPhone: booking.guestPhone,
  };

  const token = await signGuestToken(payload);
  return { error: null, booking, token };
}
