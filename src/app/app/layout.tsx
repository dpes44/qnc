import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "QCN Ad Proofs", template: "%s · QCN Ad Proofs" },
  description: "Campaign bookings and daily proof videos for Qube Cinema Nepal partners.",
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return children;
}
