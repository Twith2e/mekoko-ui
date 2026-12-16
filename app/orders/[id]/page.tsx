"use client";

import { AxiosError } from "axios";
import { ChevronRight, Loader, PackageX } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Navbar } from "@/app/_components/Navbar";
import { StatusBadge } from "@/app/_components/StatusBadge";
import { PayNowButton } from "@/app/_components/PayNowButton";
import { getToken } from "@/app/_lib/auth";
import { useProfile } from "@/app/_lib/hooks/useAuth";
import { useOrder } from "@/app/_lib/hooks/useOrder";

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString()}`;

export default function OrderDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { isError: profileError } = useProfile();
  const { data: order, isLoading, error } = useOrder(id);

  useEffect(() => {
    if (!getToken() || profileError) {
      router.replace("/auth/login");
    }
  }, [profileError, router]);

  const notFound =
    (error as AxiosError)?.response?.status === 404;

  return (
    <>
      <Navbar />
      <section className="min-h-screen bg-orange-albedo px-4 sm:px-6 lg:px-12 pt-20 lg:pt-24 pb-16">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-1.5 text-sm text-espresso"
        >
          <Link href="/" className="transition-colors hover:text-fluorescent-fire">
            Home
          </Link>
          <ChevronRight size={14} className="text-elkhound" />
          <Link
            href="/orders"
            className="transition-colors hover:text-fluorescent-fire"
          >
            My Orders
          </Link>
          <ChevronRight size={14} className="text-elkhound" />
          <span className="min-w-0 truncate text-darkout" aria-current="page">
            {id}
          </span>
        </nav>

        {isLoading ? (
          <div className="flex items-center gap-3 text-espresso">
            <Loader className="h-5 w-5 animate-spin" />
            <span className="font-garamond text-lg">Loading order…</span>
          </div>
        ) : notFound || !order ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-dashed border-sand bg-white/50 p-10 text-center">
            <PackageX className="h-12 w-12 text-elkhound" strokeWidth={1.5} />
            <p className="font-garamond text-lg text-darkout">Order not found</p>
            <Link
              href="/orders"
              className="mt-2 rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85"
            >
              Back to my orders
            </Link>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-3xl border border-sand bg-white/90 p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-garamond text-2xl font-medium text-fluorescent-fire">
                  Order
                </h1>
                <p className="mt-1 break-all font-sans text-xs text-espresso">
                  {order.order_id}
                </p>
              </div>
              <div className="flex gap-2">
                <StatusBadge status={order.payment_status} />
                <StatusBadge status={order.delivery_status} />
              </div>
            </div>

            {order.payment_status === "pending" && (
              <div className="mt-6 rounded-2xl bg-orange-albedo p-5">
                <p className="text-sm text-espresso">
                  This order is waiting for payment. It&apos;s held for you for a limited time.
                </p>
                <PayNowButton orderId={order.order_id} className="mt-4 sm:max-w-xs" />
              </div>
            )}

            <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-elkhound">
                  Recipient
                </dt>
                <dd className="text-darkout">{order.recipient_name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-elkhound">
                  Phone
                </dt>
                <dd className="text-darkout">{order.phone}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs uppercase tracking-wide text-elkhound">
                  Address
                </dt>
                <dd className="text-darkout">
                  {order.first_address}
                  {order.second_address ? `, ${order.second_address}` : ""},{" "}
                  {order.city}, {order.state}, {order.postal_code},{" "}
                  {order.country}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-2 border-t border-sand pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-espresso">Subtotal</span>
                <span className="text-darkout">{naira(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-espresso">Delivery fee</span>
                <span className="text-darkout">
                  {naira(order.delivery_fee)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-sand pt-3">
                <span className="font-garamond text-lg text-darkout">
                  Total
                </span>
                <span className="font-sans text-lg font-medium text-fluorescent-fire">
                  {naira(order.total_amount)}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
