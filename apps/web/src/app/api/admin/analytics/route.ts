import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import { getLocalSandboxState } from "@/lib/local-sandbox-store";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const activeProps = store.properties.filter((p) => p.isActive);
      return NextResponse.json({
        metrics: {
          totalProperties: activeProps.length,
          verifiedProperties: activeProps.filter((p) => p.isVerified).length,
          totalUsers: store.users.filter((u) => u.isActive).length,
          totalBookings: activeProps.reduce((sum, p) => sum + (p._count?.bookings || 0), 0),
          pendingKyc: store.verifications.filter((v) => v.status === "pending").length,
          pendingReports: store.reports.filter((r) => r.status === "pending").length,
          estimatedBrokerageSavedINR: activeProps.reduce((sum, p) => sum + p.monthlyRentMin, 0),
        },
        recentAuditLogs: store.auditLogs.slice(0, 25),
      });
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
