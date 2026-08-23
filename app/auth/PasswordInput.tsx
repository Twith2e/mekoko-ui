"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

type PasswordInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  label?: string;
};

export default function PasswordInput({
  value,
  onChange,
  placeholder = "Password",
  ariaLabel,
  label,
}: PasswordInputProps) {
  const [show, setShow] = useState(false);

  const field = (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full rounded-2xl border-2 border-sand bg-white px-4 py-3 pr-12 text-sm text-warm-dark placeholder:text-warm-dark/30 outline-none transition-colors focus:border-terracotta"
        required
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-espresso/60 transition-colors hover:text-fluorescent-fire"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );

  if (!label) return field;

  return (
    <label className="flex flex-col gap-1.5 text-left">
      <span className="text-xs font-semibold uppercase tracking-wide text-elkhound">
        {label}
      </span>
      {field}
    </label>
  );
}
