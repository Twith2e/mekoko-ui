"use client";

import { CheckCircle2, Clock, Loader, XCircle } from "lucide-react";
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

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-sand bg-white/90 p-8 text-center shadow-sm">
      {children}
    </div>
  );
}

function CheckoutCompleteContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const { data, isLoading, timedOut } = useVerifyPayment(reference);

  let body: React.ReactNode;

  if (!reference) {
    body = (
      <Card>
        <XCircle className="mx-auto h-14 w-14 text-red-500" strokeWidth={1.5} />
        <h1 className="mt-4 font-garamond text-2xl font-medium text-fluorescent-fire">
          Missing payment reference
        </h1>
        <p className="mt-2 text-sm text-espresso">
          We couldn&apos;t find a payment reference in the link. If you completed a
          payment, check your order history.
        </p>
        <Link
          href="/orders"
          className="mt-6 inline-block rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85"
        >
          View my orders
        </Link>
      </Card>
    );
  } else if (isLoading && !data) {
    body = (
      <Card>
        <Loader className="mx-auto h-10 w-10 animate-spin text-fluorescent-fire" />
        <p className="mt-4 font-garamond text-lg text-darkout">
          Confirming your payment…
        </p>
      </Card>
    );
  } else if (data?.payment_status === "success") {
    const orderId = getLastOrderId(reference);
    body = (
      <Card>
        <CheckCircle2 className="mx-auto h-14 w-14 text-sage" strokeWidth={1.5} />
        <h1 className="mt-4 font-garamond text-3xl font-medium text-fluorescent-fire">
          Payment successful!
        </h1>
        <p className="mt-2 text-sm text-espresso">
          Thank you — your order is confirmed.
        </p>
        <Link
          href={orderId ? `/orders/${orderId}` : "/orders"}
          className="mt-6 inline-block rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85"
        >
          {orderId ? "View order" : "View my orders"}
        </Link>
      </Card>
    );
  } else if (data?.payment_status === "failed") {
    body = (
      <Card>
        <XCircle className="mx-auto h-14 w-14 text-red-500" strokeWidth={1.5} />
        <h1 className="mt-4 font-garamond text-2xl font-medium text-fluorescent-fire">
          Payment failed
        </h1>
        <p className="mt-2 text-sm text-espresso">
          Your payment didn&apos;t go through. You can start a new checkout to try
          again.
        </p>
        <Link
          href="/checkout"
          className="mt-6 inline-block rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85"
        >
          Back to checkout
        </Link>
      </Card>
    );
  } else if (timedOut) {
    body = (
      <Card>
        <Clock className="mx-auto h-14 w-14 text-elkhound" strokeWidth={1.5} />
        <h1 className="mt-4 font-garamond text-2xl font-medium text-fluorescent-fire">
          Still processing
        </h1>
        <p className="mt-2 text-sm text-espresso">
          Your payment is taking longer than usual to confirm — this is common for
          bank transfers. We&apos;ll email you once it&apos;s confirmed.
        </p>
        <Link
          href="/orders"
          className="mt-6 inline-block rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85"
        >
          View my orders
        </Link>
      </Card>
    );
  } else {
    // pending, still polling
    body = (
      <Card>
        <Loader className="mx-auto h-10 w-10 animate-spin text-fluorescent-fire" />
        <p className="mt-4 font-garamond text-lg text-darkout">
          We&apos;re confirming your payment…
        </p>
        <p className="mt-1 text-sm text-espresso">
          This can take a moment, please don&apos;t close this page.
        </p>
      </Card>
    );
  }

  return (
    <>
      <Navbar />
      <section className="flex min-h-screen items-center justify-center bg-orange-albedo px-4 pt-20">
        {body}
      </section>
    </>
  );
}

export default function CheckoutCompletePage() {
  return (
    <Suspense fallback={null}>
      <CheckoutCompleteContent />
    </Suspense>
  );
}
