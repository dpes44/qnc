import { AppShell } from "@/components/app-shell";

export default function Layout({ children }: LayoutProps<"/app/theatre">) {
  return <AppShell role="theatre">{children}</AppShell>;
}
