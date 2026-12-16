import { InputHTMLAttributes, useId } from "react";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Shown under the input in red; also marks the input invalid. */
  error?: string;
  /** Quiet helper text under the input, hidden while there is an error. */
  hint?: string;
};

export function FormField({ label, error, hint, className, id, required, ...props }: FormFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const noteId = `${inputId}-note`;
  const note = error || hint;

  return (
    <div className="flex flex-1 flex-col gap-1.5 text-left font-sans">
      <label htmlFor={inputId} className="text-sm font-medium text-darkout">
        {label}
        {required && (
          <span className="text-fluorescent-fire" aria-hidden>
            {" "}*
          </span>
        )}
      </label>
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
        className={`h-12 w-full rounded-xl border bg-white px-4 text-[0.95rem] text-darkout outline-none transition placeholder:text-espresso/40 focus:border-primary focus:ring-4 focus:ring-ring/25 ${
          error ? "border-tone-danger" : "border-sand hover:border-espresso/40"
        } ${className ?? ""}`}
        {...props}
      />
      {note && (
        <p
          id={noteId}
          className={`text-xs ${error ? "text-tone-danger" : "text-espresso/80"}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}
