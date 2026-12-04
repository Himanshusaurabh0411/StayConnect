import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import { getLocalSandboxState, saveLocalSandboxState } from "@/lib/local-sandbox-store";
import { requireAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const decisionSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["verified", "rejected"]),
  verificationLevel: z.number().int().min(1).max(4).optional(),
  reviewerNotes: z.string().trim().max(500).optional(),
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
      const all = getLocalSandboxState().verifications;
      const filtered = status && status !== "all" ? all.filter((v) => v.status === status) : all;
      return NextResponse.json({ verifications: filtered, count: filtered.length });
    }

    const verifications = await prisma.kycVerification.findMany({
      where: status && status !== "all" ? { status } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: { select: { id: true, phone: true, role: true, profile: { select: { displayName: true } } } },
        property: { select: { id: true, name: true, city: true, locality: true, verificationLevel: true } },
      },
    });

    return NextResponse.json({ verifications, count: verifications.length });
  } catch (err) {
    console.error("Admin verifications GET error:", err);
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
    const parsed = decisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id, decision, verificationLevel, reviewerNotes } = parsed.data;

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const target = store.verifications.find((v) => v.id === id);
      if (!target) {
        return NextResponse.json({ error: "Verification record not found" }, { status: 404 });
      }
      target.status = decision;
      target.reviewerNotes = reviewerNotes ?? target.reviewerNotes;
      if (decision === "verified" && target.property) {
        const prop = store.properties.find((p) => p.id === target.property?.id);
        if (prop) {
          prop.isVerified = true;
          prop.verificationLevel = verificationLevel ?? 3;
        }
      }
      saveLocalSandboxState(store);

      await recordAuditLog({
        actorUserId: auth.user.userId,
        action: `ADMIN_KYC_${decision.toUpperCase()}`,
        entityType: "KycVerification",
        entityId: id,
        ipAddress: getClientIp(req),
        metadata: { propertyId: target.property?.id, verificationLevel },
      });

      return NextResponse.json({ success: true, verification: target });
    }

    const existing = await prisma.kycVerification.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Verification record not found" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const kyc = await tx.kycVerification.update({
        where: { id },
        data: {
          status: decision,
          reviewerNotes: reviewerNotes ?? existing.reviewerNotes,
          verifiedByUserId: auth.user.userId,
          verifiedAt: decision === "verified" ? new Date() : null,
        },
      });

      if (decision === "verified" && existing.propertyId) {
        await tx.property.update({
          where: { id: existing.propertyId },
          data: {
            isVerified: true,
            ...(verificationLevel ? { verificationLevel } : { verificationLevel: 3 }),
          },
        });
      }

      return kyc;
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: `ADMIN_KYC_${decision.toUpperCase()}`,
      entityType: "KycVerification",
      entityId: id,
      ipAddress: getClientIp(req),
      metadata: { propertyId: existing.propertyId, verificationLevel },
    });

    return NextResponse.json({ success: true, verification: updated });
  } catch (err) {
    console.error("Admin verifications PATCH error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
