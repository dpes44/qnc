import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Oswald } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Condensed headings, close to the QCN proposal's display type.
const oswald = Oswald({ variable: "--font-display", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Qube Cinema Nepal · Digital Theater Advertising",
    template: "%s · Qube Cinema Nepal",
  },
  description:
    "Advertise on the big screen across Nepal's largest cinema theater network: 75+ screens in 45+ cities, reaching 3.5M+ moviegoers a month.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#14284a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${oswald.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
