import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { reportCreateSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp, rateLimitExceededResponse } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const rate = await checkRateLimit(`report:create:${auth.user.userId}`, 10, 3600);
    if (!rate.allowed) return rateLimitExceededResponse(rate.resetAt);

    const body = await req.json();
    const parsed = reportCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const report = await prisma.userReport.create({
      data: {
        reporterId: auth.user.userId,
        targetType: d.targetType,
        propertyId: d.propertyId || null,
        reportedUserId: d.reportedUserId || null,
        category: d.category,
        description: d.description,
        status: "pending",
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "SAFETY_REPORT_FILED",
      entityType: "UserReport",
      entityId: report.id,
      ipAddress: getClientIp(req),
      metadata: { targetType: d.targetType, category: d.category },
    });

    return NextResponse.json({ success: true, report }, { status: 201 });
  } catch (err) {
    console.error("Report POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
