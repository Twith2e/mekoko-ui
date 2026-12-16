import { Loader } from "lucide-react";

export function SubmitButton({
  pending,
  children,
  className = "",
}: {
  pending?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={`flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-[0.95rem] font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.99] disabled:opacity-70 ${className}`}
    >
      {pending ? <Loader className="size-5 animate-spin" aria-label="Working" /> : children}
    </button>
  );
}

export function FormAlert({
  tone = "danger",
  children,
}: {
  tone?: "danger" | "success";
  children: React.ReactNode;
}) {
  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-sm ${
        tone === "danger" ? "bg-tone-danger-bg text-tone-danger" : "bg-tone-success-bg text-tone-success"
      }`}
    >
      {children}
    </p>
  );
}
