import { InputHTMLAttributes } from "react";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function FormField({ label, className, ...props }: FormFieldProps) {
  return (
    <label className="flex flex-1 flex-col gap-1.5 text-left">
      <span className="text-xs font-semibold uppercase tracking-wide text-elkhound">
        {label}
      </span>
      <input
        className={`w-full rounded-2xl border-2 border-sand bg-white px-4 py-3 text-sm text-warm-dark placeholder:text-warm-dark/30 outline-none transition-colors focus:border-terracotta ${className ?? ""}`}
        {...props}
      />
    </label>
  );
}
