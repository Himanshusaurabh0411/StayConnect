import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  let revokeAll = false;

  try {
    const body = await req.json().catch(() => ({}));
    revokeAll = Boolean(body?.allDevices);
  } catch {
    revokeAll = false;
  }

  if (user && revokeAll) {
    await prisma.user
      .update({
        where: { id: user.userId },
        data: { tokenVersion: { increment: 1 } },
      })
      .catch(() => {});
  }

  if (user) {
    await recordAuditLog({
      actorUserId: user.userId,
      action: revokeAll ? "AUTH_LOGOUT_ALL_DEVICES" : "AUTH_LOGOUT",
      entityType: "User",
      entityId: user.userId,
      ipAddress: getClientIp(req),
    });
  }

  const res = NextResponse.json({ success: true, message: "Logged out successfully" });
  res.cookies.delete("stayconnect_session");
  res.cookies.delete("stayconnect_guest_session");
  return res;
}
