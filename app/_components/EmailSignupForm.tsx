"use client";

import { ArrowRight, CheckCircle2, Loader } from "lucide-react";
import { useState } from "react";
import api from "@/lib/api";
import { getErrorMessage } from "../_lib/errors";
import { useWaitListedCount } from "../_lib/hooks/useWaitlist";

/**
 * Email sign-up for news of new drops. Posts to the waitlist endpoint, so the
 * addresses appear on the admin's Waitlist page.
 */
export default function EmailSignupForm({ onDark = false }: { onDark?: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const { data: count } = useWaitListedCount();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) {
      setError("Enter a valid email address.");
      return;
    }
    setStatus("sending");
    try {
      await api.post("/v1/waitlist/join", { email: address });
      setStatus("done");
    } catch (err) {
      setError(getErrorMessage(err, "Something went wrong. Please try again."));
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <p
        role="status"
        className={`flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold ${
          onDark ? "bg-white/10 text-white" : "bg-tone-success-bg text-tone-success"
        }`}
      >
        <CheckCircle2 className="size-5 shrink-0" />
        You&apos;re on the list. We&apos;ll email you when something new is ready.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div
        className={`flex items-center gap-2 rounded-full border p-1.5 transition focus-within:ring-4 ${
          onDark
            ? "border-white/20 bg-white/10 focus-within:ring-white/15"
            : "border-sand bg-white focus-within:border-primary focus-within:ring-ring/25"
        }`}
      >
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          placeholder="Your email address"
          aria-label="Email address"
          aria-invalid={error ? true : undefined}
          className={`h-11 min-w-0 flex-1 bg-transparent pl-4 text-[0.95rem] outline-none ${
            onDark ? "text-white placeholder:text-white/50" : "text-darkout placeholder:text-espresso/40"
          }`}
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold transition disabled:opacity-70 ${
            onDark ? "bg-white text-plum hover:bg-cream" : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          {status === "sending" ? (
            <Loader className="size-5 animate-spin" aria-label="Sending" />
          ) : (
            <>
              Notify me <ArrowRight size={16} />
            </>
          )}
        </button>
      </div>
      {error ? (
        <p role="alert" className={`mt-2 pl-5 text-sm ${onDark ? "text-blush" : "text-tone-danger"}`}>
          {error}
        </p>
      ) : (
        typeof count === "number" &&
        count > 0 && (
          <p className={`mt-3 pl-5 text-sm ${onDark ? "text-white/70" : "text-espresso"}`}>
            Join {count.toLocaleString()} crochet lovers already on the list.
          </p>
        )
      )}
    </form>
  );
}
