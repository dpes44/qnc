import { AppShell } from "@/components/app-shell";

export default function Layout({ children }: LayoutProps<"/company">) {
  return <AppShell role="company">{children}</AppShell>;
}
