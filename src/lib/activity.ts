import "server-only";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

const LABELS: Record<string, string> = {
  login: "signed in",
  logout: "signed out",
  "account.create": "created an account",
  "account.enable": "turned on an account",
  "account.disable": "turned off an account",
  "user.create": "added a login",
  "user.enable": "turned on a login",
  "user.disable": "turned off a login",
  "user.password_reset": "reset a password",
  "campaign.create": "created a campaign",
  "booking.add": "added theatres to a campaign",
  "booking.remove": "removed a theatre from a campaign",
  "booking.edit": "changed a theatre's dates",
  "proof.upload": "uploaded a proof video",
  "proof.replace": "replaced a proof video",
  "proof.delete": "deleted a proof video",
  "proof.accept": "accepted a proof video",
  "proof.flag": "flagged a proof video",
  "cleanup.videos_deleted": "deleted old videos (storage cleanup)",
};

export function describeAction(action: string) {
  return LABELS[action] ?? action;
}

/** A short human summary of the details we store with each entry. */
export function describeDetails(details: Record<string, unknown> | null) {
  if (!details) return "";
  const d = details as Record<string, string | number | boolean | undefined>;
  const parts: string[] = [];
  for (const k of ["name", "campaign", "organization", "email", "date"] as const) if (d[k]) parts.push(String(d[k]));
  if (d.theatres) parts.push(`${d.theatres} theatre(s)`);
  if (d.count) parts.push(`${d.count} video(s)`);
  if (d.late) parts.push("late");
  if (d.comment) parts.push(`“${d.comment}”`);
  return parts.join(" · ");
}

export async function recentActivity(limit: number) {
  return db
    .select({
      id: schema.auditLogs.id,
      action: schema.auditLogs.action,
      details: schema.auditLogs.details,
      createdAt: schema.auditLogs.createdAt,
      userName: schema.users.name,
      userEmail: schema.users.email,
      orgName: schema.organizations.name,
    })
    .from(schema.auditLogs)
    .leftJoin(schema.users, eq(schema.users.id, schema.auditLogs.userId))
    .leftJoin(schema.organizations, eq(schema.organizations.id, schema.users.organizationId))
    .orderBy(desc(schema.auditLogs.createdAt))
    .limit(limit);
}
