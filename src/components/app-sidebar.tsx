"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clapperboard,
  Film,
  History,
  LayoutDashboard,
  Megaphone,
  Menu,
  PlusCircle,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/db/schema";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const NAV: Record<Role, NavItem[]> = {
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/admin/accounts", label: "Accounts", icon: Users },
    { href: "/admin/campaigns", label: "Campaigns", icon: Megaphone },
    { href: "/admin/activity", label: "Activity", icon: History },
  ],
  company: [
    { href: "/company", label: "Campaigns", icon: Megaphone },
    { href: "/company/campaigns/new", label: "New campaign", icon: PlusCircle },
  ],
  theatre: [{ href: "/theatre", label: "My campaigns", icon: Film }],
};

const ROLE_LABEL: Record<Role, string> = {
  admin: "Super admin",
  company: "Product company",
  theatre: "Theatre",
};

type Props = { role: Role; user: ReactNode; signOut: ReactNode };

export function AppSidebar(props: Props) {
  return <SidebarView {...props} pathname={usePathname()} />;
}

/** The sidebar without an active item: the fallback while the pathname is unknown. */
export function SidebarView({ role, user, signOut, pathname = "" }: Props & { pathname?: string }) {
  const [open, setOpen] = useState(false);
  const items = NAV[role];
  // The longest matching href wins, so /company/campaigns/new doesn't also light up /company.
  const active = pathname
    ? items
        .filter((i) => (i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(i.href + "/")))
        .sort((a, b) => b.href.length - a.href.length)[0]
    : undefined;

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <span className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-black/20">
          <Clapperboard className="size-5" />
        </span>
        <div className="leading-tight">
          <div className="font-semibold text-white">QNC Ad Proofs</div>
          <div className="text-xs text-sidebar-foreground/70">{ROLE_LABEL[role]}</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {items.map((item) => {
          const isActive = item === active;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-primary font-medium text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4.5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-sidebar-border p-3">
        {user}
        {signOut}
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-sidebar text-sidebar-foreground md:block">{content}</aside>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-sidebar px-4 text-white md:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="-ml-1.5 rounded-md p-1.5 hover:bg-sidebar-accent"
        >
          <Menu className="size-5" />
        </button>
        <span className="flex size-7 items-center justify-center rounded-md bg-sidebar-primary">
          <Clapperboard className="size-4" />
        </span>
        <span className="font-semibold">QNC Ad Proofs</span>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40 animate-in fade-in-0" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-sidebar text-sidebar-foreground shadow-xl animate-in slide-in-from-left duration-200">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute top-5 right-3 rounded-md p-1.5 text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <X className="size-5" />
            </button>
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
