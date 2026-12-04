import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import { getLocalSandboxState, saveLocalSandboxState } from "@/lib/local-sandbox-store";
import { requireAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const resolveSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["resolved", "dismissed"]),
  resolutionNotes: z.string().trim().max(500).optional(),
  pauseProperty: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    if (useLocalSandboxFallback()) {
      const all = getLocalSandboxState().reports;
      const filtered = status && status !== "all" ? all.filter((r) => r.status === status) : all;
      return NextResponse.json({ reports: filtered, count: filtered.length });
    }

    const reports = await prisma.userReport.findMany({
      where: status && status !== "all" ? { status } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        property: { select: { id: true, name: true, city: true, isPaused: true } },
        reporter: { select: { id: true, phone: true, profile: { select: { displayName: true } } } },
        reportedUser: { select: { id: true, phone: true, profile: { select: { displayName: true } } } },
      },
    });

    return NextResponse.json({ reports, count: reports.length });
  } catch (err) {
    console.error("Admin reports GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const parsed = resolveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id, status, resolutionNotes, pauseProperty } = parsed.data;

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const target = store.reports.find((r) => r.id === id);
      if (!target) {
        return NextResponse.json({ error: "Report not found" }, { status: 404 });
      }
      target.status = status;
      target.resolutionNotes = resolutionNotes ?? null;
      if (pauseProperty && target.property) {
        target.property.isPaused = true;
        const prop = store.properties.find((p) => p.id === target.property?.id);
        if (prop) prop.isPaused = true;
      }
      saveLocalSandboxState(store);

      await recordAuditLog({
        actorUserId: auth.user.userId,
        action: `ADMIN_REPORT_${status.toUpperCase()}`,
        entityType: "UserReport",
        entityId: id,
        ipAddress: getClientIp(req),
        metadata: { pauseProperty: Boolean(pauseProperty) },
      });

      return NextResponse.json({ success: true, report: target });
    }

    const existing = await prisma.userReport.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const rep = await tx.userReport.update({
        where: { id },
        data: {
          status,
          resolutionNotes: resolutionNotes ?? null,
          resolvedById: auth.user.userId,
          resolvedAt: new Date(),
        },
      });

      if (pauseProperty && existing.propertyId) {
        await tx.property.update({
          where: { id: existing.propertyId },
          data: { isPaused: true },
        });
      }

      return rep;
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: `ADMIN_REPORT_${status.toUpperCase()}`,
      entityType: "UserReport",
      entityId: id,
      ipAddress: getClientIp(req),
      metadata: { pauseProperty: Boolean(pauseProperty) },
    });

    return NextResponse.json({ success: true, report: updated });
  } catch (err) {
    console.error("Admin reports PATCH error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
