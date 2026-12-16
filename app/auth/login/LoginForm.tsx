"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FormField } from "@/app/_components/FormField";
import { FormAlert, SubmitButton } from "@/app/_components/FormBits";
import { getErrorMessage } from "@/app/_lib/errors";
import { useLogin } from "@/app/_lib/hooks/useAuth";
import { safeNext } from "@/app/_lib/redirect";
import PasswordInput from "../PasswordInput";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const login = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = "Enter a valid email address.";
    if (!password) found.password = "Enter your password.";
    setErrors(found);
    if (found.email || found.password) return;

    try {
      await login.mutateAsync({ email: email.trim(), password });
      router.push(safeNext(next));
    } catch (err) {
      setErrors({ form: getErrorMessage(err, "Unable to sign in. Please try again.") });
    }
  }

  const withNext = (href: string) => (next ? `${href}?next=${encodeURIComponent(next)}` : href);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {searchParams.get("reason") === "password" && (
        <FormAlert tone="success">Your password has been changed. Sign in with your new password.</FormAlert>
      )}
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setErrors((er) => ({ ...er, email: undefined, form: undefined }));
        }}
        placeholder="you@example.com"
        error={errors.email}
      />
      <div>
        <PasswordInput
          label="Password"
          value={password}
          onChange={(v) => {
            setPassword(v);
            setErrors((er) => ({ ...er, password: undefined, form: undefined }));
          }}
          error={errors.password}
        />
        <div className="mt-2 flex justify-end">
          <Link
            href="/auth/forgot"
            className="text-sm font-medium text-espresso underline-offset-4 hover:text-fluorescent-fire hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      {errors.form && <FormAlert>{errors.form}</FormAlert>}

      <SubmitButton pending={login.isPending}>Sign in</SubmitButton>

      <p className="text-center text-sm text-espresso">
        New to Mekoko?{" "}
        <Link href={withNext("/auth/register")} className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
