"use client";

import { Check, Clock, Loader, RotateCw, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/app/_components/Navbar";
import { useVerifyPayment } from "@/app/_lib/hooks/usePayment";

function getLastOrderId(reference: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("mekoko_last_order");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { order_id: string; reference: string };
    return parsed.reference === reference ? parsed.order_id : null;
  } catch {
    return null;
  }
}

type Tone = "success" | "danger" | "warning" | "neutral";

const TONE: Record<Tone, string> = {
  success: "bg-tone-success-bg text-tone-success",
  danger: "bg-tone-danger-bg text-tone-danger",
  warning: "bg-tone-warning-bg text-tone-warning",
  neutral: "bg-parchment text-primary",
};

function StatusCard({
  tone,
  icon,
  title,
  children,
  actions,
}: {
  tone: Tone;
  icon: React.ReactNode;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-md rounded-3xl border border-sand bg-white p-8 text-center sm:p-10" role="status">
      <div className={`mx-auto flex size-16 items-center justify-center rounded-full ${TONE[tone]}`}>{icon}</div>
      <h1 className="mt-6 font-garamond text-3xl font-medium text-darkout sm:text-4xl">{title}</h1>
      {children && <div className="mx-auto mt-3 max-w-sm text-espresso">{children}</div>}
      {actions && <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>}
    </div>
  );
}

const primaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90";
const secondaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-sand bg-white px-7 text-sm font-semibold text-darkout transition hover:border-espresso/40";

function CheckoutCompleteContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const { data, isLoading, isError, refetch, isFetching, timedOut } = useVerifyPayment(reference);
  const orderId = reference ? getLastOrderId(reference) : null;
  const orderHref = orderId ? `/orders/${orderId}` : "/orders";

  if (!reference) {
    return (
      <StatusCard
        tone="danger"
        icon={<X className="size-7" />}
        title="No payment to check"
        actions={<Link href="/orders" className={primaryBtn}>View my orders</Link>}
      >
        This link is missing its payment reference. If you paid, your order will show in
        your order history.
      </StatusCard>
    );
  }

  if (data?.payment_status === "success") {
    return (
      <StatusCard
        tone="success"
        icon={<Check className="size-8" strokeWidth={2.5} />}
        title="Thank you!"
        actions={
          <>
            <Link href={orderHref} className={primaryBtn}>{orderId ? "View your order" : "View my orders"}</Link>
            <Link href="/" className={secondaryBtn}>Keep shopping</Link>
          </>
        }
      >
        Your payment went through and your order is confirmed. We&apos;ll start stitching it
        soon.
      </StatusCard>
    );
  }

  if (data?.payment_status === "failed") {
    return (
      <StatusCard
        tone="danger"
        icon={<X className="size-7" />}
        title="Payment didn't go through"
        actions={
          <>
            <Link href={orderHref} className={primaryBtn}>{orderId ? "View your order" : "View my orders"}</Link>
            <Link href="/" className={secondaryBtn}>Back to the shop</Link>
          </>
        }
      >
        You haven&apos;t been charged. While your order is still open you can try paying again
        from the order page.
      </StatusCard>
    );
  }

  if (isError) {
    return (
      <StatusCard
        tone="warning"
        icon={<Clock className="size-7" />}
        title="We couldn't check your payment"
        actions={
          <>
            <button type="button" onClick={() => refetch()} disabled={isFetching} className={primaryBtn}>
              <RotateCw size={16} className={isFetching ? "animate-spin" : ""} /> Check again
            </button>
            <Link href={orderHref} className={secondaryBtn}>View order</Link>
          </>
        }
      >
        This is usually a connection hiccup. If you were charged, your order will update on
        its own.
      </StatusCard>
    );
  }

  if (timedOut) {
    return (
      <StatusCard
        tone="warning"
        icon={<Clock className="size-7" />}
        title="Still confirming"
        actions={<Link href={orderHref} className={primaryBtn}>View order</Link>}
      >
        Your payment is taking longer than usual to confirm. This is common with bank
        transfers. Your order will update once it clears.
      </StatusCard>
    );
  }

  return (
    <StatusCard tone="neutral" icon={<Loader className="size-7 animate-spin" />} title="Confirming your payment…">
      {isLoading ? "Just a moment." : "This can take a moment. Please keep this page open."}
    </StatusCard>
  );
}

export default function CheckoutCompletePage() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-screen items-center justify-center bg-orange-albedo px-4 pt-24 pb-16 font-sans">
        <Suspense fallback={null}>
          <CheckoutCompleteContent />
        </Suspense>
      </main>
    </>
  );
}
