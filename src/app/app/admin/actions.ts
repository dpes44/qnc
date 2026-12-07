"use server";

import { revalidatePath } from "next/cache";
import { eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { hashPassword, requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import type { ActionState } from "@/lib/action-state";
import { destroyUserSessions } from "@/lib/session";

const password = z.string().min(8, "Password must be at least 8 characters.");
const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email."));

async function emailTaken(address: string) {
  const [row] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(sql`lower(${schema.users.email}) = ${address}`)
    .limit(1);
  return !!row;
}

const CreateAccountSchema = z.object({
  type: z.enum(["company", "theatre"]),
  orgName: z.string().trim().min(1, "Enter a name."),
  city: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  userName: z.string().trim().min(1, "Enter the contact person's name."),
  email,
  password,
});

export async function createAccount(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const parsed = CreateAccountSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (await emailTaken(d.email)) return { error: "That email already has a login." };

  const passwordHash = await hashPassword(d.password);
  const org = await db.transaction(async (tx) => {
    const [org] = await tx
      .insert(schema.organizations)
      .values({ name: d.orgName, type: d.type, city: d.city || null, phone: d.phone || null })
      .returning();
    await tx.insert(schema.users).values({
      name: d.userName,
      email: d.email,
      passwordHash,
      role: d.type,
      organizationId: org.id,
    });
    return org;
  });

  await logActivity({
    userId: admin.id,
    action: "account.create",
    entityType: "organization",
    entityId: org.id,
    details: { name: org.name, type: org.type, email: d.email },
  });
  revalidatePath("/app/admin", "layout");
  return { ok: true, message: `${org.name} created. Login: ${d.email}` };
}

const AddUserSchema = z.object({
  organizationId: z.uuid(),
  name: z.string().trim().min(1, "Enter a name."),
  email,
  password,
});

export async function addUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const parsed = AddUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  const [org] = await db
    .select()
    .from(schema.organizations)
    .where(eq(schema.organizations.id, d.organizationId))
    .limit(1);
  if (!org) return { error: "Account not found." };
  if (await emailTaken(d.email)) return { error: "That email already has a login." };

  const [user] = await db
    .insert(schema.users)
    .values({
      name: d.name,
      email: d.email,
      passwordHash: await hashPassword(d.password),
      role: org.type,
      organizationId: org.id,
    })
    .returning({ id: schema.users.id });

  await logActivity({
    userId: admin.id,
    action: "user.create",
    entityType: "user",
    entityId: user.id,
    details: { email: d.email, organization: org.name },
  });
  revalidatePath("/app/admin", "layout");
  return { ok: true, message: `Login added: ${d.email}` };
}

export async function setOrganizationActive(organizationId: string, active: boolean) {
  const admin = await requireUser("admin");
  const [org] = await db
    .update(schema.organizations)
    .set({ active })
    .where(eq(schema.organizations.id, organizationId))
    .returning();
  if (!org) return;
  if (!active) {
    const members = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.organizationId, organizationId));
    if (members.length) {
      await db.delete(schema.sessions).where(
        inArray(
          schema.sessions.userId,
          members.map((m) => m.id),
        ),
      );
    }
  }
  await logActivity({
    userId: admin.id,
    action: active ? "account.enable" : "account.disable",
    entityType: "organization",
    entityId: org.id,
    details: { name: org.name },
  });
  revalidatePath("/app/admin", "layout");
}

export async function setUserActive(userId: string, active: boolean) {
  const admin = await requireUser("admin");
  if (userId === admin.id) return;
  const [user] = await db.update(schema.users).set({ active }).where(eq(schema.users.id, userId)).returning();
  if (!user) return;
  if (!active) await destroyUserSessions(userId);
  await logActivity({
    userId: admin.id,
    action: active ? "user.enable" : "user.disable",
    entityType: "user",
    entityId: userId,
    details: { email: user.email },
  });
  revalidatePath("/app/admin", "layout");
}

const ResetSchema = z.object({ userId: z.uuid(), password });

export async function resetPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const parsed = ResetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const [user] = await db
    .update(schema.users)
    .set({ passwordHash: await hashPassword(parsed.data.password) })
    .where(eq(schema.users.id, parsed.data.userId))
    .returning();
  if (!user) return { error: "User not found." };
  await destroyUserSessions(user.id);
  await logActivity({
    userId: admin.id,
    action: "user.password_reset",
    entityType: "user",
    entityId: user.id,
    details: { email: user.email },
  });
  return { ok: true, message: `Password changed for ${user.email}. They have been signed out.` };
}
