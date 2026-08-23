"use client";

import { ChevronLeft, ChevronRight, PackageOpen } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Navbar } from "@/app/_components/Navbar";
import { StatusBadge } from "@/app/_components/StatusBadge";
import { getToken } from "@/app/_lib/auth";
import { useProfile } from "@/app/_lib/hooks/useAuth";
import { useOrders } from "@/app/_lib/hooks/useOrder";

const LIMIT = 10;
const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString()}`;

function OrdersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));

  const { isError: profileError } = useProfile();
  const { data, isLoading } = useOrders(page, LIMIT);

  useEffect(() => {
    if (!getToken() || profileError) {
      router.replace("/auth/login");
    }
  }, [profileError, router]);

  const orders = data?.data ?? [];
  const total = data?.total ?? 0;
  const hasNext = page * LIMIT < total;
  const hasPrev = page > 1;

  const goToPage = (next: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    router.push(`?${params.toString()}`);
  };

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
          <span className="text-darkout" aria-current="page">
            My Orders
          </span>
        </nav>

        <h1 className="mb-8 font-garamond text-3xl font-medium text-darkout">
          My Orders
        </h1>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl bg-white/60"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-dashed border-sand bg-white/50 p-10 text-center">
            <PackageOpen className="h-12 w-12 text-elkhound" strokeWidth={1.5} />
            <p className="font-garamond text-lg text-darkout">
              You haven&apos;t placed any orders yet
            </p>
            <Link
              href="/"
              className="mt-2 rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85"
            >
              Browse the collection
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex flex-col gap-4">
              {orders.map((order) => (
                <li key={order.order_id}>
                  <Link
                    href={`/orders/${order.order_id}`}
                    className="flex flex-col gap-3 rounded-2xl border border-sand bg-white/90 p-5 transition-colors hover:border-terracotta sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="break-all font-sans text-xs text-espresso">
                        {order.order_id}
                      </p>
                      <p className="mt-1 text-darkout">{order.recipient_name}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={order.payment_status} />
                      <StatusBadge status={order.delivery_status} />
                      <span className="font-sans font-medium text-fluorescent-fire">
                        {naira(order.total_amount)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={!hasPrev}
                aria-label="Previous page"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sand text-espresso transition-colors hover:border-terracotta disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm text-espresso">Page {page}</span>
              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={!hasNext}
                aria-label="Next page"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sand text-espresso transition-colors hover:border-terracotta disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={null}>
      <OrdersContent />
    </Suspense>
  );
}
