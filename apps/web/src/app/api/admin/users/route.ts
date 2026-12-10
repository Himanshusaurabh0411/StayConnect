import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import { getLocalSandboxState, saveLocalSandboxState } from "@/lib/local-sandbox-store";
import { requireAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const updateUserAdminSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["student", "owner", "staff", "admin"]).optional(),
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
    const roleFilter = (searchParams.get("role") || "all").toLowerCase();
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || "25")));

    if (useLocalSandboxFallback()) {
      const ql = q.toLowerCase();
      const filtered = getLocalSandboxState().users.filter((u) => {
        if (roleFilter !== "all" && u.role !== roleFilter) return false;
        if (ql) {
          const hay = `${u.phone} ${u.email || ""} ${u.role} ${u.profile?.displayName || ""} ${u.profile?.city || ""}`.toLowerCase();
          if (!hay.includes(ql)) return false;
        }
        return true;
      });
      const total = filtered.length;
      const paged = filtered.slice((page - 1) * limit, page * limit);
      return NextResponse.json({
        users: paged,
        count: paged.length,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      });
    }

    const where: Record<string, any> = {};
    if (roleFilter !== "all") where.role = roleFilter;
    if (q) {
      where.OR = [
        { phone: { contains: q } },
        { email: { contains: q, mode: "insensitive" } },
        { profile: { displayName: { contains: q, mode: "insensitive" } } },
        { profile: { city: { contains: q, mode: "insensitive" } } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          phone: true,
          email: true,
          role: true,
          isPhoneVerified: true,
          isEmailVerified: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          profile: {
            select: {
              displayName: true,
              city: true,
              occupation: true,
              collegeName: true,
            },
          },
          _count: {
            select: {
              properties: true,
              bookings: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      users,
      count: users.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    unstable_rethrow(err);
    console.error("Admin users GET error:", err);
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
    const parsed = updateUserAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id, role, isActive } = parsed.data;
    if (id === auth.user.userId && (isActive === false || (role && role !== "admin"))) {
      return NextResponse.json(
        { error: "You cannot suspend or demote your own admin session." },
        { status: 400 }
      );
    }

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const target = store.users.find((u) => u.id === id);
      if (!target) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      if (role) target.role = role;
      if (isActive !== undefined) target.isActive = isActive;
      saveLocalSandboxState(store);

      await recordAuditLog({
        actorUserId: auth.user.userId,
        action: "ADMIN_USER_UPDATED",
        entityType: "User",
        entityId: id,
        ipAddress: getClientIp(req),
        metadata: { role, isActive },
      });

      return NextResponse.json({
        success: true,
        user: {
          id: target.id,
          phone: target.phone,
          email: target.email,
          role: target.role,
          isActive: target.isActive,
        },
      });
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(role ? { role } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
      select: {
        id: true,
        phone: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "ADMIN_USER_UPDATED",
      entityType: "User",
      entityId: id,
      ipAddress: getClientIp(req),
      metadata: { role, isActive },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err) {
    unstable_rethrow(err);
    console.error("Admin users PATCH error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
