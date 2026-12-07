"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { HOME_FOR_ROLE, verifyPassword } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import type { ActionState } from "@/lib/action-state";
import { createSession } from "@/lib/session";

const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1),
});

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = LoginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your email and password." };
  const { email, password } = parsed.data;

  const [user] = await db
    .select({
      id: schema.users.id,
      role: schema.users.role,
      passwordHash: schema.users.passwordHash,
      active: schema.users.active,
      orgActive: schema.organizations.active,
    })
    .from(schema.users)
    .leftJoin(schema.organizations, eq(schema.organizations.id, schema.users.organizationId))
    .where(sql`lower(${schema.users.email}) = ${email}`)
    .limit(1);

  const valid = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !valid) return { error: "Wrong email or password." };
  if (!user.active || user.orgActive === false) {
    return { error: "This account is turned off. Contact the administrator." };
  }

  await createSession(user.id);
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, user.id));
  await logActivity({ userId: user.id, action: "login" });
  revalidatePath("/", "layout");
  redirect(HOME_FOR_ROLE[user.role]);
}
