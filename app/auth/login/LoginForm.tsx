"use client";

import { Loader } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FormField } from "@/app/_components/FormField";
import { getErrorMessage } from "../../_lib/errors";
import { useForgotPassword, useLogin } from "../../_lib/hooks/useAuth";
import PasswordInput from "../PasswordInput";

type View = "login" | "forgot";

/** Only same-site paths, so ?next= can't send someone to another site. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : "/";
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();
  const forgot = useForgotPassword();

  const [view, setView] = useState<View>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function switchView(next: View) {
    setView(next);
    setError("");
    setSent(false);
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      await login.mutateAsync({ email, password });
      router.push(safeNext(searchParams.get("next")));
    } catch (err) {
      setError(getErrorMessage(err, "Unable to log in. Please try again."));
    }
  }

  async function handleForgot(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      await forgot.mutateAsync(email);
      setSent(true);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to send the reset link. Please try again."),
      );
    }
  }

  if (view === "forgot") {
    return (
      <form onSubmit={handleForgot} noValidate className="flex flex-col gap-5">
        <div>
          <h2 className="font-garamond text-3xl font-medium text-fluorescent-fire">
            Reset password
          </h2>
          <p className="mt-1 text-sm text-espresso">
            Enter your email and we&apos;ll send you a reset link.
          </p>
        </div>

        {sent ? (
          <div className="rounded-2xl border border-sage/30 bg-sage/10 px-5 py-4 text-sm text-sage">
            If an account exists for <strong>{email}</strong>, a password reset
            link is on its way.
          </div>
        ) : (
          <>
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

            {error && (
              <p role="alert" className="pl-1 text-xs text-red-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={forgot.isPending}
              className="flex items-center justify-center rounded-full bg-fluorescent-fire px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85 active:scale-95 disabled:opacity-70"
            >
              {forgot.isPending ? (
                <Loader className="h-5 w-5 animate-spin" />
              ) : (
                "Send reset link"
              )}
            </button>
          </>
        )}

        <p className="text-center text-sm text-espresso">
          <button
            type="button"
            onClick={() => switchView("login")}
            className="font-semibold text-fluorescent-fire hover:underline"
          >
            Back to log in
          </button>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={handleLogin} noValidate className="flex flex-col gap-5">
      <div>
        <h2 className="font-garamond text-3xl font-medium text-fluorescent-fire">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-espresso">
          Log in to continue your crochet journey.
        </p>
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
        placeholder="Enter your password"
        ariaLabel="Password"
      />

      <div className="-mt-2 flex justify-end">
        <button
          type="button"
          onClick={() => switchView("forgot")}
          className="text-xs font-medium text-espresso hover:text-fluorescent-fire hover:underline"
        >
          Forgot password?
        </button>
      </div>

      {error && (
        <p role="alert" className="pl-1 text-xs text-red-500">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={login.isPending}
        className="flex items-center justify-center rounded-full bg-fluorescent-fire px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85 active:scale-95 disabled:opacity-70"
      >
        {login.isPending ? (
          <Loader className="h-5 w-5 animate-spin" />
        ) : (
          "Log in"
        )}
      </button>

      <p className="text-center text-sm text-espresso">
        Don&apos;t have an account?{" "}
        <Link
          href="/auth/register"
          className="font-semibold text-fluorescent-fire hover:underline"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}
