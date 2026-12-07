import "server-only";
import { prisma } from "@/server/db";

/**
 * Append-only audit log for sensitive actions (Prompt 3 §6). Every admin
 * mutation writes a row; administrative reads of student records log too
 * (privacy model, DATABASE_ARCHITECTURE.md §7).
 */
export async function audit(options: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  detail?: Record<string, unknown>;
  ip?: string | null;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: options.actorId ?? null,
        action: options.action,
        entityType: options.entityType,
        entityId: options.entityId ?? null,
        detailJson: (options.detail ?? undefined) as never,
        ip: options.ip ?? null,
      },
    });
  } catch (error) {
    // The audit log must never break the request — log and continue.
    console.error("audit write failed", error);
  }
}
