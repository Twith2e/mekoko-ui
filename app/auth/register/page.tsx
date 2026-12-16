import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "../AuthShell";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = { title: "Create an account — Mekoko" };

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join Mekoko"
      title="Create your account"
      subtitle="Check out faster and follow every order from stitching to your door."
    >
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
