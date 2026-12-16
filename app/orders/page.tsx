"use client";

import { ChevronLeft, ChevronRight, PackageOpen } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AccountShell, AccountSkeleton } from "@/app/_components/AccountShell";
import { DeliveryProgress } from "@/app/_components/DeliveryProgress";
import { StatusBadge } from "@/app/_components/StatusBadge";
import { useOrders } from "@/app/_lib/hooks/useOrder";
import { formatKobo, shortOrderId } from "@/app/_lib/format";
import { headlineStatus } from "@/app/_lib/status";
import { getErrorMessage } from "@/app/_lib/errors";
import { OrderResponse } from "@/app/_lib/types";

const LIMIT = 10;

function OrdersList() {
  const searchParams = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const { data, isLoading, isError, error, refetch } = useOrders(page, LIMIT);

  if (isLoading) return <AccountSkeleton />;

  if (isError) {
    return (
      <div className="rounded-3xl border border-sand bg-white p-8 text-center">
        <p className="font-garamond text-2xl text-darkout">We couldn&apos;t load your orders</p>
        <p className="mt-2 text-sm text-espresso">{getErrorMessage(error, "Please try again.")}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-6 inline-flex h-11 items-center rounded-full border border-sand bg-white px-6 text-sm font-semibold text-darkout hover:border-espresso/40"
        >
          Try again
        </button>
      </div>
    );
  }

  const orders = data?.data ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / LIMIT));

  if (orders.length === 0 && page === 1) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-sand p-12 text-center">
        <PackageOpen className="size-12 text-espresso/50" strokeWidth={1.5} />
        <p className="font-garamond text-2xl text-darkout">No orders yet</p>
        <p className="text-sm text-espresso">When you order something, you can follow it here.</p>
        <Link
          href="/"
          className="mt-3 inline-flex h-12 items-center rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          Browse the collection
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-4 text-sm text-espresso">
        {total} {total === 1 ? "order" : "orders"}
      </p>
      <ul className="flex flex-col gap-4">
        {orders.map((order) => (
          <li key={order.order_id}>
            <OrderCard order={order} />
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-3">
          <PageLink page={page - 1} disabled={page <= 1} label="Previous page">
            <ChevronLeft size={18} />
          </PageLink>
          <span className="text-sm text-espresso">
            Page {page} of {pages}
          </span>
          <PageLink page={page + 1} disabled={page >= pages} label="Next page">
            <ChevronRight size={18} />
          </PageLink>
        </nav>
      )}
    </>
  );
}

function OrderCard({ order }: { order: OrderResponse }) {
  const unpaid = order.payment_status === "pending" && order.delivery_status !== "cancelled";
  const tracking = order.payment_status === "success" && !["cancelled", "tangled"].includes(order.delivery_status);
  const headline = headlineStatus(order);

  return (
    <Link
      href={`/orders/${order.order_id}`}
      className="group block rounded-3xl border border-sand bg-white p-5 transition hover:border-espresso/30 hover:shadow-[0_6px_24px_-12px_rgb(43_33_29/0.25)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-garamond text-2xl text-darkout">Order #{shortOrderId(order.order_id)}</p>
          <p className="mt-1 text-sm text-espresso">
            To {order.recipient_name} · {order.city}, {order.state}
          </p>
        </div>
        <StatusBadge meta={headline} />
      </div>

      {tracking && (
        <div className="mt-5">
          <DeliveryProgress status={order.delivery_status} compact />
          <p className="mt-2 text-sm text-espresso">{headline.description}</p>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between border-t border-dashed border-sand pt-4">
        <span className="text-lg font-semibold text-darkout tabular-nums">{formatKobo(order.total_amount)}</span>
        <span className={`inline-flex items-center gap-1 text-sm font-semibold ${unpaid ? "text-primary" : "text-espresso group-hover:text-darkout"}`}>
          {unpaid ? "Complete payment" : "View order"} <ChevronRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

function PageLink({
  page,
  disabled,
  label,
  children,
}: {
  page: number;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const cls = "flex size-10 items-center justify-center rounded-full border border-sand bg-white text-espresso";
  if (disabled)
    return (
      <span aria-disabled className={`${cls} opacity-40`} aria-label={label}>
        {children}
      </span>
    );
  return (
    <Link href={page > 1 ? `/orders?page=${page}` : "/orders"} aria-label={label} className={`${cls} transition hover:border-espresso/40 hover:text-darkout`}>
      {children}
    </Link>
  );
}

export default function OrdersPage() {
  return (
    <AccountShell>
      <Suspense fallback={<AccountSkeleton />}>
        <OrdersList />
      </Suspense>
    </AccountShell>
  );
}
