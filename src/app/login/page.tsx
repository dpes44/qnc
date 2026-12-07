import type { Metadata } from "next";
import { Clapperboard } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-gradient-to-br from-[oklch(0.25_0.065_264)] via-[oklch(0.35_0.13_262)] to-[oklch(0.5_0.19_258)] p-4">
      <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 size-96 rounded-full bg-sky-400/20 blur-3xl" />
      <Card className="relative w-full max-w-sm shadow-2xl shadow-black/30">
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Clapperboard className="size-5" />
          </div>
          <CardTitle className="text-xl">QNC Ad Proofs</CardTitle>
          <CardDescription>Sign in with the login you were given.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
