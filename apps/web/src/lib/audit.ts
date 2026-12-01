import { prisma } from "./prisma";

interface AuditInput {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  ipAddress?: string | null;
  metadata?: Record<string, unknown>;
}

/**
 * Writes an immutable audit event without letting logging failures crash business transactions.
 */
export async function recordAuditLog(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        ipAddress: input.ipAddress ?? null,
        metadataJson: JSON.stringify(input.metadata ?? {}),
      },
    });
  } catch (err) {
    console.error("Audit log error:", err);
  }
}
