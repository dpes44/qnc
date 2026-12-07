import "server-only";
import { cache } from "react";
import { cacheLife } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, schema } from "@/db";
import type { Role } from "@/db/schema";
import { readSession } from "./session";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  organizationId: string | null;
  organizationName: string | null;
};

export const HOME_FOR_ROLE: Record<Role, string> = {
  admin: "/app/admin",
  company: "/app/company",
  theatre: "/app/theatre",
};

/** The signed-in user, or null. Deduplicated per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;

  const [row] = await db
    .select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      role: schema.users.role,
      active: schema.users.active,
      organizationId: schema.users.organizationId,
      organizationName: schema.organizations.name,
      organizationActive: schema.organizations.active,
    })
    .from(schema.users)
    .leftJoin(schema.organizations, eq(schema.organizations.id, schema.users.organizationId))
    .where(eq(schema.users.id, session.userId))
    .limit(1);

  if (!row || !row.active) return null;
  if (row.role !== "admin" && row.organizationActive === false) return null;

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    organizationId: row.organizationId,
    organizationName: row.organizationName,
  };
});

/**
 * Display-only name/email for the sidebar. Cached in the browser for a few
 * minutes so navigations don't wait on it. Never use this for access checks:
 * use getCurrentUser / requireUser, which always read fresh.
 */
export async function getUserBadge(): Promise<{ label: string; email: string } | null> {
  "use cache: private";
  cacheLife("minutes");
  const user = await getCurrentUser();
  return user ? { label: user.organizationName ?? "Super admin", email: user.email } : null;
}

/** For pages and server actions: redirects unless signed in with one of `roles`. */
export async function requireUser(...roles: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/app/login");
  if (roles.length && !roles.includes(user.role)) redirect(HOME_FOR_ROLE[user.role]);
  return user;
}

/** Like requireUser, but for company/theatre users also guarantees an organization id. */
export async function requireOrgUser(role: "company" | "theatre") {
  const user = await requireUser(role);
  if (!user.organizationId) redirect("/app/login");
  return user as CurrentUser & { organizationId: string };
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
