"use client";

import { AxiosError } from "axios";
import { Check, ChevronLeft, Copy, Mail, PackageX } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AccountShell, AccountSkeleton } from "@/app/_components/AccountShell";
import { DeliveryProgress } from "@/app/_components/DeliveryProgress";
import { PayNowButton } from "@/app/_components/PayNowButton";
import { StatusBadge } from "@/app/_components/StatusBadge";
import { useOrder } from "@/app/_lib/hooks/useOrder";
import { formatKobo, shortOrderId } from "@/app/_lib/format";
import { deliveryStatus, headlineStatus, paymentStatus, TONE_CLASSES } from "@/app/_lib/status";
import { getErrorMessage } from "@/app/_lib/errors";
import { OrderResponse } from "@/app/_lib/types";

const CONTACT_EMAIL = "hellomekoko@gmail.com";

function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, error, refetch } = useOrder(id);

  if (isLoading) return <AccountSkeleton />;

  if (!order) {
    const missing = [400, 404].includes((error as AxiosError)?.response?.status ?? 0);
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-sand p-12 text-center">
        <PackageX className="size-12 text-espresso/50" strokeWidth={1.5} />
        <p className="font-garamond text-2xl text-darkout">
          {missing ? "We can't find that order" : "We couldn't load this order"}
        </p>
        <p className="text-sm text-espresso">
          {missing ? "It may belong to a different account." : getErrorMessage(error, "Please try again.")}
        </p>
        <div className="mt-3 flex gap-3">
          {!missing && (
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
            >
              Try again
            </button>
          )}
          <Link href="/orders" className="inline-flex h-11 items-center rounded-full border border-sand bg-white px-6 text-sm font-semibold text-darkout">
            All orders
          </Link>
        </div>
      </div>
    );
  }

  return <OrderView order={order} />;
}

function OrderView({ order }: { order: OrderResponse }) {
  const cancelled = order.delivery_status === "cancelled";
  const paid = order.payment_status === "success";
  const unpaid = order.payment_status === "pending" && !cancelled;
  const headline = headlineStatus(order);
  const subject = encodeURIComponent(`Order #${shortOrderId(order.order_id)}`);

  return (
    <div className="flex flex-col gap-5">
      <Link href="/orders" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-espresso hover:text-darkout">
        <ChevronLeft size={16} /> All orders
      </Link>

      {/* Header */}
      <section className="rounded-3xl border border-sand bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-garamond text-3xl font-medium text-darkout sm:text-4xl">
              Order #{shortOrderId(order.order_id)}
            </h2>
            <CopyId id={order.order_id} />
          </div>
          <StatusBadge meta={headline} className="text-sm" />
        </div>

        {unpaid && (
          <div className="mt-6 rounded-2xl bg-tone-warning-bg/60 p-5">
            <p className="font-semibold text-darkout">This order is waiting for payment</p>
            <p className="mt-1 text-sm text-espresso">
              We hold your pieces for a limited time. Pay {formatKobo(order.total_amount)} to confirm it.
            </p>
            <PayNowButton orderId={order.order_id} label={`Pay ${formatKobo(order.total_amount)}`} className="mt-4 sm:max-w-xs" />
          </div>
        )}

        {paid && !cancelled && order.delivery_status !== "tangled" && (
          <div className="mt-8">
            <DeliveryProgress status={order.delivery_status} />
          </div>
        )}

        {(cancelled || order.delivery_status === "tangled" || order.payment_status === "failed") && (
          <Notice meta={cancelled || order.delivery_status === "tangled" ? deliveryStatus(order.delivery_status) : paymentStatus(order.payment_status)} />
        )}
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Delivery */}
        <section className="rounded-3xl border border-sand bg-white p-6 sm:p-7">
          <h3 className="font-garamond text-2xl text-darkout">Delivering to</h3>
          <address className="mt-3 not-italic leading-relaxed text-espresso">
            <span className="font-semibold text-darkout">{order.recipient_name}</span>
            <br />
            {order.first_address}
            {order.second_address && (
              <>
                <br />
                {order.second_address}
              </>
            )}
            <br />
            {order.city}, {order.state} {order.postal_code}
            <br />
            {order.country}
          </address>
          <p className="mt-3 text-sm text-espresso">{order.phone}</p>
        </section>

        {/* Payment */}
        <section className="rounded-3xl border border-sand bg-white p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-garamond text-2xl text-darkout">Payment</h3>
            <StatusBadge meta={paymentStatus(order.payment_status)} />
          </div>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-espresso">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatKobo(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-espresso">
              <dt>Delivery</dt>
              <dd className="tabular-nums">{formatKobo(order.delivery_fee)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-dashed border-sand pt-3">
              <dt className="font-garamond text-xl text-darkout">Total</dt>
              <dd className="text-xl font-semibold text-darkout tabular-nums">{formatKobo(order.total_amount)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <p className="flex flex-wrap items-center gap-2 text-sm text-espresso">
        <Mail size={16} className="text-espresso/70" />
        Questions about this order?
        <a href={`mailto:${CONTACT_EMAIL}?subject=${subject}`} className="font-semibold text-primary hover:underline">
          Email us
        </a>
      </p>
    </div>
  );
}

function Notice({ meta }: { meta: ReturnType<typeof deliveryStatus> }) {
  const Icon = meta.icon;
  return (
    <div className={`mt-6 flex items-start gap-3 rounded-2xl p-5 ${TONE_CLASSES[meta.tone]}`}>
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="font-semibold">{meta.label}</p>
        <p className="mt-0.5 text-sm text-darkout/80">{meta.description}</p>
      </div>
    </div>
  );
}

function CopyId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(id).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-md text-left text-xs text-espresso hover:text-darkout"
      aria-label="Copy full order ID"
    >
      <span className="truncate font-mono">{id}</span>
      {copied ? <Check size={13} className="shrink-0 text-tone-success" /> : <Copy size={13} className="shrink-0" />}
    </button>
  );
}

export default function OrderDetailPage() {
  return (
    <AccountShell>
      <OrderDetail />
    </AccountShell>
  );
}
