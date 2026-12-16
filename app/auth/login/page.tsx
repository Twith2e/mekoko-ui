import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "../AuthShell";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Sign in — Mekoko" };

export default function LoginPage() {
  return (
    <AuthShell eyebrow="Welcome back" title="Sign in" subtitle="Pick up where you left off. Your bag is waiting.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
