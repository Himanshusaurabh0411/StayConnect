import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { createHash } from "crypto";
import { prisma, useLocalSandboxFallback } from "./prisma";
import { getLocalSandboxState } from "./local-sandbox-store";

const DEV_FALLBACK_SECRET =
  "stayconnect_local_dev_only_secret_key_change_in_production_64chars";

function getJwtSecretBytes(): Uint8Array {
  const configured =
    process.env.JWT_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET;

  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "CRITICAL SECURITY ERROR: JWT_SECRET / AUTH_SECRET is not set in production environment."
      );
    }
    return new TextEncoder().encode(DEV_FALLBACK_SECRET);
  }

  if (configured.length < 32 && process.env.NODE_ENV === "production") {
    throw new Error("CRITICAL SECURITY ERROR: JWT_SECRET must be at least 32 characters.");
  }

  return new TextEncoder().encode(configured);
}

/**
 * Formats 10-digit Indian phone numbers consistently to "+91 XXXXX XXXXX"
 * matching seeded records and preventing duplicate accounts.
 */
export function normalizeIndianPhone(input: string): string {
  const digits = input.replace(/\D/g, "").slice(-10);
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return input.trim();
}

export function extractTenDigitPhone(input: string): string {
  return input.replace(/\D/g, "").slice(-10);
}

export function hashOtp(phone: string, otp: string): string {
  const salt =
    process.env.JWT_SECRET ||
    process.env.AUTH_SECRET ||
    DEV_FALLBACK_SECRET;
  return createHash("sha256")
    .update(`${normalizeIndianPhone(phone)}:${otp}:${salt}`)
    .digest("hex");
}

export interface UserSessionPayload {
  userId: string;
  role: "admin" | "owner" | "staff" | "student";
  organizationId?: string | null;
  phone: string;
  email?: string | null;
  tokenVersion?: number;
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
    .sign(getJwtSecretBytes());
}

export async function signGuestToken(payload: GuestSessionPayload): Promise<string> {
  return new SignJWT({ ...payload, isGuest: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecretBytes());
}

// ── Token Verification ──
export async function verifyUserToken(token: string): Promise<UserSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    if (!payload?.userId || !payload?.role) return null;
    return payload as unknown as UserSessionPayload;
  } catch {
    return null;
  }
}

export async function verifyGuestToken(token: string): Promise<GuestSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    if (!payload?.bookingId || !payload?.tenantId) return null;
    return payload as unknown as GuestSessionPayload;
  } catch {
    return null;
  }
}

function extractTokenFromReqOrCookies(req?: NextRequest, cookieName = "stayconnect_session"): string | undefined {
  let token = req?.cookies?.get(cookieName)?.value;
  if (!token && req && cookieName === "stayconnect_session") {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    }
  }
  return token;
}

// ── Session Getters for Server Components & Route Handlers ──
export async function getCurrentUser(req?: NextRequest): Promise<UserSessionPayload | null> {
  let token = extractTokenFromReqOrCookies(req, "stayconnect_session");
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
  let token = extractTokenFromReqOrCookies(req, "stayconnect_guest_session");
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

// ── DB-Verified Authorization Guards for API Routes ──
export async function requireAuth(req?: NextRequest) {
  const tokenUser = await getCurrentUser(req);
  if (!tokenUser) {
    return { error: "Unauthorized. Please sign in.", status: 401, user: null };
  }

  if (useLocalSandboxFallback()) {
    const store = getLocalSandboxState();
    const sUser = store.users.find((u) => u.id === tokenUser.userId);
    if (!sUser || !sUser.isActive) {
      return { error: "Account not found or suspended.", status: 401, user: null };
    }
    if (
      tokenUser.tokenVersion !== undefined &&
      sUser.tokenVersion !== tokenUser.tokenVersion
    ) {
      return { error: "Session revoked. Please sign in again.", status: 401, user: null };
    }
    return {
      error: null,
      status: 200,
      user: {
        userId: sUser.id,
        role: sUser.role,
        organizationId: sUser.organizationId,
        phone: sUser.phone,
        email: sUser.email,
        tokenVersion: sUser.tokenVersion,
      } satisfies UserSessionPayload,
    };
  }

  // Enforce live DB state: ensures suspended accounts and revoked tokenVersions are rejected
  const dbUser = await prisma.user.findUnique({
    where: { id: tokenUser.userId },
    select: {
      id: true,
      role: true,
      organizationId: true,
      phone: true,
      email: true,
      isActive: true,
      tokenVersion: true,
    },
  });

  if (!dbUser || !dbUser.isActive) {
    return { error: "Account not found or suspended.", status: 401, user: null };
  }

  if (
    tokenUser.tokenVersion !== undefined &&
    dbUser.tokenVersion !== tokenUser.tokenVersion
  ) {
    return { error: "Session revoked. Please sign in again.", status: 401, user: null };
  }

  const liveUser: UserSessionPayload = {
    userId: dbUser.id,
    role: dbUser.role as UserSessionPayload["role"],
    organizationId: dbUser.organizationId,
    phone: dbUser.phone,
    email: dbUser.email,
    tokenVersion: dbUser.tokenVersion,
  };

  return { error: null, status: 200, user: liveUser };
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
export async function authenticateGuestByBooking(bookingCode: string, phone: string) {
  const booking = await prisma.booking.findUnique({
    where: { bookingCode: bookingCode.trim().toUpperCase() },
    include: {
      property: true,
      tenant: true,
    },
  });

  if (!booking) {
    return { error: "Booking code not found.", booking: null, token: null };
  }

  const cleanInputPhone = extractTenDigitPhone(phone);
  const cleanGuestPhone = extractTenDigitPhone(booking.guestPhone);

  if (cleanInputPhone.length !== 10 || cleanInputPhone !== cleanGuestPhone) {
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
