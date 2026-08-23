"use client";

import { Loader } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormField } from "@/app/_components/FormField";
import { getErrorMessage } from "../../_lib/errors";
import { useRegister } from "../../_lib/hooks/useAuth";
import PasswordInput from "../PasswordInput";

export default function RegisterForm() {
  const router = useRouter();
  const register = useRegister();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter a password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await register.mutateAsync({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email,
        password,
        confirm_password: confirmPassword,
      });
      router.push("/");
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to create your account. Please try again."),
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div>
        <h2 className="font-garamond text-3xl font-medium text-fluorescent-fire">
          Create account
        </h2>
        <p className="mt-1 text-sm text-espresso">
          Join us and start stitching your story.
        </p>
      </div>

      <div className="flex gap-3">
        <FormField
          label="First name"
          value={firstName}
          onChange={(e) => {
            setFirstName(e.target.value);
            if (error) setError("");
          }}
          placeholder="Ada"
          required
        />
        <FormField
          label="Last name"
          value={lastName}
          onChange={(e) => {
            setLastName(e.target.value);
            if (error) setError("");
          }}
          placeholder="Lovelace"
          required
        />
      </div>

      <FormField
        label="Email"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError("");
        }}
        placeholder="you@example.com"
        required
      />
      <PasswordInput
        label="Password"
        value={password}
        onChange={(v) => {
          setPassword(v);
          if (error) setError("");
        }}
        placeholder="Create a password"
        ariaLabel="Password"
      />
      <PasswordInput
        label="Confirm password"
        value={confirmPassword}
        onChange={(v) => {
          setConfirmPassword(v);
          if (error) setError("");
        }}
        placeholder="Re-enter your password"
        ariaLabel="Confirm password"
      />

      {error && (
        <p role="alert" className="pl-1 text-xs text-red-500">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={register.isPending}
        className="flex items-center justify-center rounded-full bg-fluorescent-fire px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85 active:scale-95 disabled:opacity-70"
      >
        {register.isPending ? (
          <Loader className="h-5 w-5 animate-spin" />
        ) : (
          "Create account"
        )}
      </button>

      <p className="text-center text-sm text-espresso">
        Already have an account?{" "}
        <Link
          href="/auth/login"
          className="font-semibold text-fluorescent-fire hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
