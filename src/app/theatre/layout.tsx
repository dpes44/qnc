import { AppShell } from "@/components/app-shell";

export default function Layout({ children }: LayoutProps<"/theatre">) {
  return <AppShell role="theatre">{children}</AppShell>;
}
