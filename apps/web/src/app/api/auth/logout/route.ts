import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ success: true, message: "Logged out successfully" });
  res.cookies.delete("stayconnect_session");
  res.cookies.delete("stayconnect_guest_session");
  return res;
}
