import { prisma, useLocalSandboxFallback } from "./prisma";
import {
  generateSandboxId,
  getLocalSandboxState,
  saveLocalSandboxState,
} from "./local-sandbox-store";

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
  if (useLocalSandboxFallback()) {
    const store = getLocalSandboxState();
    const actor = input.actorUserId
      ? store.users.find((u) => u.id === input.actorUserId) || null
      : null;
    store.auditLogs.unshift({
      id: generateSandboxId("audit"),
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadataJson: JSON.stringify(input.metadata ?? {}),
      createdAt: new Date().toISOString(),
      actor: actor ? { id: actor.id, phone: actor.phone, role: actor.role } : null,
    });
    store.auditLogs = store.auditLogs.slice(0, 100);
    saveLocalSandboxState(store);
    return;
  }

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
