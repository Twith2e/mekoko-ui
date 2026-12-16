"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccountShell } from "../_components/AccountShell";
import { FormAlert, SubmitButton } from "../_components/FormBits";
import PasswordInput, { PasswordRules, passwordIsStrong } from "../auth/PasswordInput";
import { useChangePassword, useLogout, useProfile } from "../_lib/hooks/useAuth";
import { getErrorMessage } from "../_lib/errors";

/** date_joined is YYYY-MM-DD. */
function formatJoined(date?: string) {
  if (!date) return null;
  const d = new Date(`${date}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
}

function ProfileDetails() {
  const { data: profile } = useProfile();
  if (!profile) return null;
  const joined = formatJoined(profile.date_joined);
  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  return (
    <section className="rounded-3xl border border-sand bg-white p-6 sm:p-8">
      <div className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-peach font-garamond text-2xl text-darkout" aria-hidden>
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate font-garamond text-2xl text-darkout">{profile.name}</p>
          <p className="truncate text-espresso">{profile.email}</p>
        </div>
      </div>
      {joined && <p className="mt-5 border-t border-dashed border-sand pt-4 text-sm text-espresso">Member since {joined}</p>}
    </section>
  );
}

type Errors = { current?: string; next?: string; confirm?: string; form?: string };

function ChangePasswordForm() {
  const router = useRouter();
  const logout = useLogout();
  const change = useChangePassword();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const clear = (key: keyof Errors) => setErrors((er) => ({ ...er, [key]: undefined, form: undefined }));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: Errors = {};
    if (!current) found.current = "Enter your current password.";
    if (!passwordIsStrong(next)) found.next = "Your new password needs everything listed below.";
    else if (next === current) found.next = "Choose a password you haven't used here.";
    if (confirm !== next) found.confirm = "The passwords don't match.";
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      await change.mutateAsync({ current_password: current, new_password: next, confirm_new_password: confirm });
    } catch (err) {
      setErrors({ form: getErrorMessage(err, "Couldn't change your password. Please try again.") });
      return;
    }
    // The backend signs the account out everywhere after a password change,
    // so sign in again with the new password.
    await logout();
    router.replace("/auth/login?reason=password&next=/profile");
  }

  return (
    <section className="rounded-3xl border border-sand bg-white p-6 sm:p-8">
      <h2 className="font-garamond text-2xl text-darkout">Change password</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-5 flex max-w-md flex-col gap-5">
        <PasswordInput
          label="Current password"
          value={current}
          onChange={(v) => {
            setCurrent(v);
            clear("current");
          }}
          error={errors.current}
        />
        <PasswordInput
          label="New password"
          autoComplete="new-password"
          value={next}
          onChange={(v) => {
            setNext(v);
            clear("next");
          }}
          error={errors.next}
        >
          <PasswordRules value={next} />
        </PasswordInput>
        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={(v) => {
            setConfirm(v);
            clear("confirm");
          }}
          error={errors.confirm}
        />

        {errors.form && <FormAlert>{errors.form}</FormAlert>}
        <p className="text-sm text-espresso">You&apos;ll be signed out everywhere and asked to sign in with the new password.</p>

        <SubmitButton pending={change.isPending} className="sm:w-fit sm:px-8">
          Update password
        </SubmitButton>
      </form>
    </section>
  );
}

export default function ProfilePage() {
  return (
    <AccountShell>
      <div className="flex flex-col gap-5">
        <ProfileDetails />
        <ChangePasswordForm />
        <Link
          href="/auth/logout"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-sand bg-white px-6 py-3 text-sm font-semibold text-darkout transition hover:border-tone-danger/40 hover:text-tone-danger"
        >
          <LogOut size={16} /> Sign out
        </Link>
      </div>
    </AccountShell>
  );
}
