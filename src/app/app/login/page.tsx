import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-brand-navy p-4">
      <Image src="/brand/cinema-hall.webp" alt="" fill priority className="object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-br from-brand-navy/95 via-brand-navy/80 to-brand-blue/60" />
      <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-sky/20 blur-3xl" />

      <Card className="relative w-full max-w-sm shadow-2xl shadow-black/40">
        <CardHeader className="items-center text-center">
          <Image src="/brand/qcn-logo.png" alt="Qube Cinema Nepal" width={436} height={230} className="mx-auto mb-2 h-20 w-auto" priority />
          <CardTitle className="font-display text-xl tracking-wide uppercase">Partner sign in</CardTitle>
          <CardDescription>Advertisers and theatres: sign in with the login QCN gave you.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>

      <Link href="/" className="relative mt-6 inline-flex items-center gap-1.5 text-sm text-white/75 hover:text-white">
        <ArrowLeft className="size-4" />
        Back to the website
      </Link>
    </main>
  );
}
