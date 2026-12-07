"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { destroySession } from "@/lib/session";

export async function logout() {
  const user = await getCurrentUser();
  await destroySession();
  if (user) await logActivity({ userId: user.id, action: "logout" });
  // Drop anything the browser kept for this session (e.g. the sidebar badge).
  revalidatePath("/", "layout");
  redirect("/app/login");
}
