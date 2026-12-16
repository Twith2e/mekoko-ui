"use client";

import { Loader, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useProfile } from "../_lib/hooks/useAuth";
import { useInitializePayment } from "../_lib/hooks/usePayment";
import { getErrorCode, getErrorMessage } from "../_lib/errors";
import { getOrCreateIdempotencyKey, newIdempotencyKey } from "../_lib/payment/idempotency";

/** Sends the shopper to Paystack for an order that is saved but not yet paid. */
export function PayNowButton({
  orderId,
  label = "Pay now",
  retry = true,
  className = "",
}: {
  orderId: string;
  label?: string;
  /** A retry uses a fresh idempotency key; see newIdempotencyKey. */
  retry?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const { data: profile } = useProfile();
  const initialize = useInitializePayment();
  const [error, setError] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  async function pay() {
    setError("");
    try {
      const res = await initialize.mutateAsync({
        order_public_id: orderId,
        email: profile?.email ?? "",
        idempotency_key: retry ? newIdempotencyKey(orderId) : getOrCreateIdempotencyKey(orderId),
      });
      sessionStorage.setItem(
        "mekoko_last_order",
        JSON.stringify({ order_id: orderId, reference: res.reference }),
      );
      setRedirecting(true);
      window.location.assign(res.authorization_url);
    } catch (err) {
      if (getErrorCode(err) === "ORDER_ALREADY_PAID") {
        router.push(`/orders/${orderId}`);
        router.refresh();
        return;
      }
      setError(getErrorMessage(err, "Couldn't open the payment page. Please try again."));
    }
  }

  const busy = initialize.isPending || redirecting;

  return (
    <div className={className}>
      <button
        type="button"
        onClick={pay}
        disabled={busy}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-70"
      >
        {busy ? <Loader className="size-5 animate-spin" /> : <><Lock size={16} /> {label}</>}
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-tone-danger-bg px-4 py-3 text-sm text-tone-danger">
          {error}
        </p>
      )}
    </div>
  );
}
