import { AppShell } from "@/components/app-shell";

export default function Layout({ children }: LayoutProps<"/app/admin">) {
  return <AppShell role="admin">{children}</AppShell>;
}
