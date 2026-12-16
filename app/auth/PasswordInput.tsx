"use client";

import { Check, Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

type PasswordInputProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  autoComplete?: "current-password" | "new-password";
  error?: string;
  id?: string;
  /** Extra content under the field, such as the password rules checklist. */
  children?: React.ReactNode;
};

export default function PasswordInput({
  value,
  onChange,
  label,
  placeholder,
  autoComplete = "current-password",
  error,
  id,
  children,
}: PasswordInputProps) {
  const [show, setShow] = useState(false);
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className="flex flex-col gap-1.5 text-left font-sans">
      <label htmlFor={inputId} className="text-sm font-medium text-darkout">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`h-12 w-full rounded-xl border bg-white px-4 pr-12 text-[0.95rem] text-darkout outline-none transition placeholder:text-espresso/40 focus:border-primary focus:ring-4 focus:ring-ring/25 ${
            error ? "border-tone-danger" : "border-sand hover:border-espresso/40"
          }`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-espresso/60 transition hover:bg-parchment hover:text-darkout"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-tone-danger">
          {error}
        </p>
      )}
      {children}
    </div>
  );
}

/** The backend's rules (auth/helpers.go ValidatePassword). */
export const PASSWORD_RULES = [
  { label: "8+ characters", test: (pw: string) => pw.length >= 8 },
  { label: "Uppercase letter", test: (pw: string) => /[A-Z]/.test(pw) },
  { label: "Lowercase letter", test: (pw: string) => /[a-z]/.test(pw) },
  { label: "Number", test: (pw: string) => /[0-9]/.test(pw) },
  { label: "Symbol", test: (pw: string) => /[^A-Za-z0-9]/.test(pw) },
];

export const passwordIsStrong = (pw: string) => PASSWORD_RULES.every((r) => r.test(pw));

export function PasswordRules({ value }: { value: string }) {
  return (
    <ul className="mt-1 flex flex-wrap gap-1.5" aria-label="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        return (
          <li
            key={rule.label}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors ${
              met ? "bg-tone-success-bg text-tone-success" : "bg-parchment text-espresso"
            }`}
          >
            {met ? <Check className="size-3" strokeWidth={3} aria-hidden /> : <span className="size-1 rounded-full bg-current" aria-hidden />}
            {rule.label}
            <span className="sr-only">{met ? " (met)" : " (not met)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
