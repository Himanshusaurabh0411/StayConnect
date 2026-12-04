import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const DEV_FALLBACK_SECRET =
  "stayconnect_local_dev_only_secret_key_change_in_production_64chars";

function getEdgeJwtSecret(): Uint8Array | null {
  const configured =
    process.env.JWT_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET;
  if (!configured) {
    return process.env.NODE_ENV !== "production"
      ? new TextEncoder().encode(DEV_FALLBACK_SECRET)
      : null;
  }
  return new TextEncoder().encode(configured);
}

interface VerifiedSession {
  userId: string;
  role: string;
}

async function readVerifiedSession(req: NextRequest): Promise<VerifiedSession | null> {
  const token = req.cookies.get("stayconnect_session")?.value;
  if (!token) return null;
  const secret = getEdgeJwtSecret();
  if (!secret) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload?.userId === "string" && typeof payload?.role === "string") {
      return { userId: payload.userId, role: payload.role };
    }
    return null;
  } catch {
    return null;
  }
}

const PROTECTED_MEMBER_PATHS = ["/my-stays", "/roommates/dashboard", "/verify"];
const AUTH_PAGES = ["/auth/login", "/auth/register"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await readVerifiedSession(request);

  // Redirect unauthenticated requests on private member pages to /auth/login?next=...
  if (PROTECTED_MEMBER_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (!session) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect authenticated users visiting /auth/login or /auth/register to their dashboard
  if (AUTH_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`)) && session) {
    const nextParam = request.nextUrl.searchParams.get("next");
    const safeNext =
      nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
        ? nextParam
        : session.role === "admin"
        ? "/admin"
        : session.role === "owner" || session.role === "staff"
        ? "/owner"
        : "/my-stays";
    return NextResponse.redirect(new URL(safeNext, request.url));
  }

  const response = NextResponse.next();

  // Baseline production security headers on all routes
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");

  // Propagate verified session summary headers for downstream diagnostics
  if (session) {
    response.headers.set("X-StayConnect-Role", session.role);
  }

  // Prevent cache leakage on authenticated/mutating API endpoints
  if (pathname.startsWith("/api/")) {
    response.headers.set("Cache-Control", "no-store, max-age=0");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
