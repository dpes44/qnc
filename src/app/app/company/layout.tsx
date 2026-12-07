import { AppShell } from "@/components/app-shell";

export default function Layout({ children }: LayoutProps<"/app/company">) {
  return <AppShell role="company">{children}</AppShell>;
}
