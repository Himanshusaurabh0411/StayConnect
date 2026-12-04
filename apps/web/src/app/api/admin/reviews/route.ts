import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import { getLocalSandboxState, saveLocalSandboxState } from "@/lib/local-sandbox-store";
import { requireAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const updateReviewSchema = z.object({
  id: z.string().min(1),
  isVerifiedResident: z.boolean(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (useLocalSandboxFallback()) {
      const reviews = getLocalSandboxState().reviews;
      return NextResponse.json({ reviews, count: reviews.length });
    }

    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        property: {
          select: { id: true, name: true, city: true, locality: true, slug: true },
        },
      },
    });

    return NextResponse.json({ reviews, count: reviews.length });
  } catch (err) {
    unstable_rethrow(err);
    console.error("Admin reviews GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (useLocalSandboxFallback()) {
      const reviews = getLocalSandboxState().reviews;
      return NextResponse.json({ reviews, count: reviews.length });
    }

    const body = await req.json();
    const parsed = updateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const target = store.reviews.find((r) => r.id === parsed.data.id);
      if (!target) {
        return NextResponse.json({ error: "Review not found" }, { status: 404 });
      }
      target.isVerifiedResident = parsed.data.isVerifiedResident;
      saveLocalSandboxState(store);

      await recordAuditLog({
        actorUserId: auth.user.userId,
        action: "ADMIN_REVIEW_UPDATED",
        entityType: "Review",
        entityId: target.id,
        ipAddress: getClientIp(req),
        metadata: { isVerifiedResident: target.isVerifiedResident },
      });

      return NextResponse.json({ success: true, review: target });
    }

    const updated = await prisma.review.update({
      where: { id: parsed.data.id },
      data: { isVerifiedResident: parsed.data.isVerifiedResident },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "ADMIN_REVIEW_UPDATED",
      entityType: "Review",
      entityId: updated.id,
      ipAddress: getClientIp(req),
      metadata: { isVerifiedResident: updated.isVerifiedResident },
    });

    return NextResponse.json({ success: true, review: updated });
  } catch (err) {
    unstable_rethrow(err);
    console.error("Admin reviews PATCH error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdmin(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (useLocalSandboxFallback()) {
      const reviews = getLocalSandboxState().reviews;
      return NextResponse.json({ reviews, count: reviews.length });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Review id required" }, { status: 400 });
    }

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const idx = store.reviews.findIndex((r) => r.id === id);
      if (idx === -1) {
        return NextResponse.json({ error: "Review not found" }, { status: 404 });
      }
      const [removed] = store.reviews.splice(idx, 1);
      saveLocalSandboxState(store);

      await recordAuditLog({
        actorUserId: auth.user.userId,
        action: "ADMIN_REVIEW_DELETED",
        entityType: "Review",
        entityId: id,
        ipAddress: getClientIp(req),
        metadata: { propertyId: removed.property?.id },
      });

      return NextResponse.json({ success: true });
    }

    const existing = await prisma.review.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.review.delete({ where: { id } });

      const agg = await tx.review.aggregate({
        where: { propertyId: existing.propertyId },
        _avg: { overallRating: true },
        _count: { id: true },
      });

      await tx.property.update({
        where: { id: existing.propertyId },
        data: {
          averageRating: Number((agg._avg.overallRating ?? 4.5).toFixed(1)),
          reviewCount: agg._count.id,
        },
      });
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "ADMIN_REVIEW_DELETED",
      entityType: "Review",
      entityId: id,
      ipAddress: getClientIp(req),
      metadata: { propertyId: existing.propertyId },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    unstable_rethrow(err);
    console.error("Admin reviews DELETE error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
