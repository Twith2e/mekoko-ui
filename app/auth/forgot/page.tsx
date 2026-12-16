"use client";

import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FormField } from "@/app/_components/FormField";
import { FormAlert, SubmitButton } from "@/app/_components/FormBits";
import { getErrorMessage } from "@/app/_lib/errors";
import { useForgotPassword } from "@/app/_lib/hooks/useAuth";
import { AuthShell } from "../AuthShell";

export default function ForgotPasswordPage() {
  const forgot = useForgotPassword();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) {
      setError("Enter a valid email address.");
      return;
    }
    try {
      await forgot.mutateAsync(address);
      setSentTo(address);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to send the reset link. Please try again."));
    }
  }

  if (sentTo) {
    return (
      <AuthShell eyebrow="Check your inbox" title="Reset link sent">
        <div className="rounded-2xl border border-sand bg-white p-6">
          <div className="flex size-12 items-center justify-center rounded-full bg-tone-success-bg text-tone-success">
            <MailCheck className="size-6" />
          </div>
          <p className="mt-4 text-espresso">
            If there&apos;s an account for <span className="font-semibold text-darkout">{sentTo}</span>,
            a link to reset your password is on its way. It only works for a limited time.
          </p>
          <p className="mt-3 text-sm text-espresso">Can&apos;t see it? Check your spam folder.</p>
        </div>
        <p className="mt-6 text-center text-sm text-espresso">
          <Link href="/auth/login" className="font-semibold text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Forgot password"
      title="Reset your password"
      subtitle="Enter the email you signed up with and we'll send you a link to choose a new password."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="you@example.com"
        />
        {error && <FormAlert>{error}</FormAlert>}
        <SubmitButton pending={forgot.isPending}>Send reset link</SubmitButton>
        <p className="text-center text-sm text-espresso">
          Remembered it?{" "}
          <Link href="/auth/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
