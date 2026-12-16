"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/app/auth/AuthShell";
import PasswordInput, { PasswordRules, passwordIsStrong } from "@/app/auth/PasswordInput";
import { FormAlert, SubmitButton } from "@/app/_components/FormBits";
import { getErrorMessage } from "@/app/_lib/errors";
import { useResetPassword } from "@/app/_lib/hooks/useAuth";

/** Where the backend's reset email points: {client}/password/reset/{token}. */
export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const reset = useResetPassword();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: typeof errors = {};
    if (!passwordIsStrong(password)) found.password = "Your password needs everything listed below.";
    if (confirm !== password) found.confirm = "The passwords don't match.";
    setErrors(found);
    if (found.password || found.confirm) return;

    try {
      await reset.mutateAsync({ token, new_password: password, confirm_new_password: confirm });
      setDone(true);
    } catch (err) {
      setErrors({
        form: getErrorMessage(err, "This link may have expired. Request a new one and try again."),
      });
    }
  }

  if (done) {
    return (
      <AuthShell eyebrow="All set" title="Password updated">
        <div className="rounded-2xl border border-sand bg-white p-6">
          <div className="flex size-12 items-center justify-center rounded-full bg-tone-success-bg text-tone-success">
            <CheckCircle2 className="size-6" />
          </div>
          <p className="mt-4 text-espresso">You can now sign in with your new password.</p>
        </div>
        <Link
          href="/auth/login"
          className="mt-6 flex h-12 items-center justify-center rounded-full bg-primary text-[0.95rem] font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          Sign in
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Reset password" title="Choose a new password">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <PasswordInput
          label="New password"
          autoComplete="new-password"
          value={password}
          onChange={(v) => {
            setPassword(v);
            setErrors((er) => ({ ...er, password: undefined, form: undefined }));
          }}
          error={errors.password}
        >
          <PasswordRules value={password} />
        </PasswordInput>
        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={(v) => {
            setConfirm(v);
            setErrors((er) => ({ ...er, confirm: undefined, form: undefined }));
          }}
          error={errors.confirm}
        />

        {errors.form && (
          <FormAlert>
            {errors.form}{" "}
            <Link href="/auth/forgot" className="font-semibold underline underline-offset-2">
              Get a new link
            </Link>
          </FormAlert>
        )}

        <SubmitButton pending={reset.isPending}>Update password</SubmitButton>
      </form>
    </AuthShell>
  );
}
