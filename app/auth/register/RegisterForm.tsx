"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FormField } from "@/app/_components/FormField";
import { FormAlert, SubmitButton } from "@/app/_components/FormBits";
import { getErrorMessage } from "@/app/_lib/errors";
import { useRegister } from "@/app/_lib/hooks/useAuth";
import { safeNext } from "@/app/_lib/redirect";
import PasswordInput, { PasswordRules, passwordIsStrong } from "../PasswordInput";

type Fields = "firstName" | "lastName" | "email" | "password" | "confirm";
type Errors = Partial<Record<Fields | "form", string>>;

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const register = useRegister();

  const [values, setValues] = useState<Record<Fields, string>>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<Errors>({});

  const set = (key: Fields) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined, form: undefined }));
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: Errors = {};
    if (!values.firstName.trim()) found.firstName = "Enter your first name.";
    if (!values.lastName.trim()) found.lastName = "Enter your last name.";
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) found.email = "Enter a valid email address.";
    if (!passwordIsStrong(values.password)) found.password = "Your password needs everything listed below.";
    if (values.confirm !== values.password) found.confirm = "The passwords don't match.";
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      await register.mutateAsync({
        first_name: values.firstName.trim(),
        last_name: values.lastName.trim(),
        email: values.email.trim(),
        password: values.password,
        confirm_password: values.confirm,
      });
      router.push(safeNext(next));
    } catch (err) {
      setErrors({ form: getErrorMessage(err, "Unable to create your account. Please try again.") });
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="First name"
          autoComplete="given-name"
          value={values.firstName}
          onChange={(e) => set("firstName")(e.target.value)}
          error={errors.firstName}
        />
        <FormField
          label="Last name"
          autoComplete="family-name"
          value={values.lastName}
          onChange={(e) => set("lastName")(e.target.value)}
          error={errors.lastName}
        />
      </div>
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={(e) => set("email")(e.target.value)}
        placeholder="you@example.com"
        error={errors.email}
      />
      <PasswordInput
        label="Password"
        autoComplete="new-password"
        value={values.password}
        onChange={set("password")}
        error={errors.password}
      >
        <PasswordRules value={values.password} />
      </PasswordInput>
      <PasswordInput
        label="Confirm password"
        autoComplete="new-password"
        value={values.confirm}
        onChange={set("confirm")}
        error={errors.confirm}
      />

      {errors.form && <FormAlert>{errors.form}</FormAlert>}

      <SubmitButton pending={register.isPending}>Create account</SubmitButton>

      <p className="text-center text-sm text-espresso">
        Already have an account?{" "}
        <Link
          href={next ? `/auth/login?next=${encodeURIComponent(next)}` : "/auth/login"}
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
