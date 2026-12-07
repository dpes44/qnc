import { Suspense, type ReactNode } from "react";
import { LogOut } from "lucide-react";
import type { Role } from "@/db/schema";
import { getUserBadge } from "@/lib/auth";
import { logout } from "@/app/app/actions";
import { AppSidebar, SidebarView } from "./app-sidebar";

export function AppShell({ role, children }: { role: Role; children: ReactNode }) {
  const slots = {
    role,
    user: (
      <Suspense fallback={<div className="h-12" />}>
        <UserBadge />
      </Suspense>
    ),
    signOut: (
      <form action={logout}>
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-white"
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </form>
    ),
  };

  return (
    <>
      <Suspense fallback={<SidebarView {...slots} />}>
        <AppSidebar {...slots} />
      </Suspense>
      <div className="flex flex-1 flex-col md:pl-64">
        {/*
          Pages are capped at 6xl; a page whose root is marked data-wide gets the full width.
          The cap sits on each page root rather than on <main>, because Next keeps the previous
          page mounted (hidden) after navigating, and that page must not change this one's width.
        */}
        <main className="w-full flex-1 px-4 py-6 *:mx-auto *:max-w-6xl md:px-8 md:py-8 [&>[data-wide]]:max-w-none">
          {children}
        </main>
      </div>
    </>
  );
}

async function UserBadge() {
  const user = await getUserBadge();
  if (!user) return null;
  const { label } = user;
  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-1.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-sm font-semibold text-white">
        {label.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 leading-tight">
        <div className="truncate text-sm font-medium text-white">{label}</div>
        <div className="truncate text-xs text-sidebar-foreground/70">{user.email}</div>
      </div>
    </div>
  );
}
