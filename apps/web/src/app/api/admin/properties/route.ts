import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import { getLocalSandboxState, saveLocalSandboxState } from "@/lib/local-sandbox-store";
import { requireAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const updatePropertyAdminSchema = z.object({
  id: z.string().min(1),
  isVerified: z.boolean().optional(),
  verificationLevel: z.number().int().min(1).max(4).optional(),
  isPaused: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const filter = searchParams.get("filter") || "all";
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || "25")));

    if (useLocalSandboxFallback()) {
      const ql = q.toLowerCase();
      const filtered = getLocalSandboxState().properties.filter((p) => {
        if (filter === "verified" && !p.isVerified) return false;
        if (filter === "unverified" && p.isVerified) return false;
        if (filter === "paused" && !p.isPaused) return false;
        if (filter === "archived" && p.isActive) return false;
        if (ql) {
          const hay = `${p.name} ${p.locality} ${p.city} ${p.state} ${p.owner?.phone || ""} ${p.owner?.profile?.displayName || ""}`.toLowerCase();
          if (!hay.includes(ql)) return false;
        }
        return true;
      });
      const total = filtered.length;
      const paged = filtered.slice((page - 1) * limit, page * limit);
      return NextResponse.json({
        properties: paged,
        count: paged.length,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      });
    }

    const where: Record<string, any> = {};
    if (filter === "verified") where.isVerified = true;
    else if (filter === "unverified") where.isVerified = false;
    else if (filter === "paused") where.isPaused = true;
    else if (filter === "archived") where.isActive = false;

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { locality: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { state: { contains: q, mode: "insensitive" } },
        { owner: { phone: { contains: q } } },
      ];
    }

    const [total, rows] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          owner: {
            select: {
              id: true,
              phone: true,
              email: true,
              profile: { select: { displayName: true } },
            },
          },
          _count: {
            select: {
              bookings: true,
              visits: true,
              reviews: true,
              reports: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      properties: rows,
      count: rows.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    unstable_rethrow(err);
    console.error("Admin properties GET error:", err);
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
    const parsed = updatePropertyAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id, isVerified, verificationLevel, isPaused, isActive } = parsed.data;

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const target = store.properties.find((p) => p.id === id);
      if (!target) {
        return NextResponse.json({ error: "Property not found" }, { status: 404 });
      }
      if (isVerified !== undefined) target.isVerified = isVerified;
      if (verificationLevel !== undefined) target.verificationLevel = verificationLevel;
      if (isPaused !== undefined) target.isPaused = isPaused;
      if (isActive !== undefined) target.isActive = isActive;
      saveLocalSandboxState(store);

      await recordAuditLog({
        actorUserId: auth.user.userId,
        action: "ADMIN_PROPERTY_MODERATION",
        entityType: "Property",
        entityId: id,
        ipAddress: getClientIp(req),
        metadata: { isVerified, verificationLevel, isPaused, isActive },
      });

      return NextResponse.json({ success: true, property: target });
    }

    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const updated = await prisma.property.update({
      where: { id },
      data: {
        ...(isVerified !== undefined ? { isVerified } : {}),
        ...(verificationLevel !== undefined ? { verificationLevel } : {}),
        ...(isPaused !== undefined ? { isPaused } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "ADMIN_PROPERTY_MODERATION",
      entityType: "Property",
      entityId: id,
      ipAddress: getClientIp(req),
      metadata: { isVerified, verificationLevel, isPaused, isActive },
    });

    return NextResponse.json({ success: true, property: updated });
  } catch (err) {
    unstable_rethrow(err);
    console.error("Admin properties PATCH error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
