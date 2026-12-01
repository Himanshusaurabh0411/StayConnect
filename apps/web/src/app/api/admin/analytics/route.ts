import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const [
      totalProperties,
      verifiedProperties,
      totalUsers,
      totalBookings,
      pendingKyc,
      pendingReports,
      bookingRentSum,
      recentAuditLogs,
    ] = await Promise.all([
      prisma.property.count({ where: { isActive: true } }),
      prisma.property.count({ where: { isActive: true, isVerified: true } }),
      prisma.user.count({ where: { isActive: true } }),
      prisma.booking.count(),
      prisma.kycVerification.count({ where: { status: "pending" } }),
      prisma.userReport.count({ where: { status: "pending" } }),
      prisma.booking.aggregate({ _sum: { monthlyRent: true } }),
      prisma.auditLog.findMany({
        take: 25,
        orderBy: { createdAt: "desc" },
        include: {
          actor: { select: { id: true, phone: true, role: true } },
        },
      }),
    ]);

    return NextResponse.json({
      metrics: {
        totalProperties,
        verifiedProperties,
        totalUsers,
        totalBookings,
        pendingKyc,
        pendingReports,
        estimatedBrokerageSavedINR: bookingRentSum._sum.monthlyRent ?? 0,
      },
      recentAuditLogs,
    });
  } catch (err) {
    unstable_rethrow(err);
    console.error("Admin analytics GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
