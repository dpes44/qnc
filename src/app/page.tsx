import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, HOME_FOR_ROLE } from "@/lib/auth";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <RedirectHome />
    </Suspense>
  );
}

async function RedirectHome() {
  const user = await getCurrentUser();
  redirect(user ? HOME_FOR_ROLE[user.role] : "/login");
  return null;
}
