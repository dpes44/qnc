import "server-only";
import { db, schema } from "@/db";

export async function logActivity(entry: {
  userId: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  details?: Record<string, unknown>;
}) {
  try {
    await db.insert(schema.auditLogs).values(entry);
  } catch (err) {
    // The activity log must never break the action itself.
    console.error("audit log failed", err);
  }
}
