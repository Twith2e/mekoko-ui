"use client";

import { ChevronRight, Loader, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Titlecase } from "@/lib/utils";
import { FormField } from "../_components/FormField";
import { Navbar } from "../_components/Navbar";
import { getToken } from "../_lib/auth";
import { CartItem } from "../_lib/types";
import { useCart } from "../_lib/cart/CartContext";
import { useServerCart } from "../_lib/hooks/useCart";
import { getErrorCode, getErrorMessage } from "../_lib/errors";
import { useProfile } from "../_lib/hooks/useAuth";
import { useCreateOrder } from "../_lib/hooks/useOrder";
import { useInitializePayment } from "../_lib/hooks/usePayment";
import { getOrCreateIdempotencyKey } from "../_lib/payment/idempotency";

type Form = {
  recipient_name: string;
  phone: string;
  first_address: string;
  second_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

const emptyForm: Form = {
  recipient_name: "",
  phone: "",
  first_address: "",
  second_address: "",
  city: "",
  state: "",
  postal_code: "",
  country: "Nigeria",
};

type Phase = "form" | "creating-order" | "starting-payment" | "payment-error";

function OrderSummary({ items, title }: { items: CartItem[]; title: string }) {
  const subtotal = items.reduce(
    (sum, i) => sum + i.unit_price_at_selection * i.quantity,
    0,
  );

  return (
    <div className="rounded-3xl border border-sand bg-white/90 p-6">
      <h2 className="mb-4 font-garamond text-2xl font-medium text-fluorescent-fire">
        {title}
      </h2>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li
            key={item.variant_id}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="text-darkout">
              {item.name}
              <span className="text-espresso">
                {" "}
                · {Titlecase(item.color)} × {item.quantity}
              </span>
            </span>
            <span className="shrink-0 font-medium text-fluorescent-fire">
              {`₦${(item.unit_price_at_selection * item.quantity).toLocaleString()}`}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-center justify-between border-t border-sand pt-4">
        <span className="font-garamond text-lg text-darkout">Total</span>
        <span className="font-sans text-lg font-medium text-fluorescent-fire">
          {`₦${subtotal.toLocaleString()}`}
        </span>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { clear: clearLocalCart } = useCart();
  const { data: profile } = useProfile();
  const cartQuery = useServerCart();
  const createOrder = useCreateOrder();
  const initializePayment = useInitializePayment();

  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState<Form>(emptyForm);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<Phase>("form");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderSnapshot, setOrderSnapshot] = useState<CartItem[] | null>(null);

  useEffect(() => setMounted(true), []);

  // Prefill the recipient name from the profile once it loads.
  useEffect(() => {
    if (profile?.name) {
      setForm((f) => (f.recipient_name ? f : { ...f, recipient_name: profile.name }));
    }
  }, [profile?.name]);

  const setField =
    (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      if (error) setError("");
    };

  async function startPayment(id: string) {
    setPhase("starting-payment");
    setError("");
    try {
      const idempotencyKey = getOrCreateIdempotencyKey(id);
      const res = await initializePayment.mutateAsync({
        order_public_id: id,
        email: profile?.email ?? "",
        idempotency_key: idempotencyKey,
      });
      sessionStorage.setItem(
        "mekoko_last_order",
        JSON.stringify({ order_id: id, reference: res.reference }),
      );
      window.location.href = res.authorization_url;
    } catch (err) {
      if (getErrorCode(err) === "ORDER_ALREADY_PAID") {
        router.push(`/orders/${id}`);
        return;
      }
      setError(getErrorMessage(err, "Couldn't start payment. Please try again."));
      setPhase("payment-error");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const required: Array<keyof Form> = [
      "recipient_name",
      "phone",
      "first_address",
      "city",
      "state",
      "postal_code",
      "country",
    ];
    if (required.some((k) => !form[k].trim())) {
      setError("Please fill in all required fields.");
      return;
    }

    const cartItems = cartQuery.data ?? [];
    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setPhase("creating-order");
    try {
      const res = await createOrder.mutateAsync({
        order: cartItems.map((i) => ({
          variant_id: i.variant_id,
          quantity: Math.min(20, i.quantity),
        })),
        recipient_name: form.recipient_name.trim(),
        phone: form.phone.trim(),
        first_address: form.first_address.trim(),
        second_address: form.second_address.trim() || undefined,
        city: form.city.trim(),
        state: form.state.trim(),
        postal_code: form.postal_code.trim(),
        country: form.country.trim(),
      });

      setOrderId(res.order_id);
      setOrderSnapshot(cartItems);
      clearLocalCart();
      queryClient.invalidateQueries({ queryKey: ["cart"] });

      await startPayment(res.order_id);
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't place your order. Please try again."));
      setPhase("form");
    }
  }

  const content = () => {
    if (!mounted) return null;

    // Not logged in.
    if (!getToken()) {
      return (
        <div className="mx-auto max-w-md rounded-3xl border border-sand bg-white/90 p-8 text-center shadow-sm">
          <h1 className="font-garamond text-2xl font-medium text-fluorescent-fire">
            Please log in to check out
          </h1>
          <p className="mt-2 text-sm text-espresso">
            Your cart is saved — log in and we&apos;ll bring it along.
          </p>
          <Link
            href="/auth/login"
            className="mt-6 inline-block rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85"
          >
            Log in
          </Link>
        </div>
      );
    }

    // Order created, payment failed to start — retry without recreating the order.
    if (phase === "payment-error" && orderId && orderSnapshot) {
      return (
        <div className="flex flex-col gap-10 lg:flex-row">
          <div className="w-full lg:flex-1">
            <div className="rounded-3xl border border-sand bg-white/90 p-8 text-center">
              <h1 className="font-garamond text-2xl font-medium text-fluorescent-fire">
                Your order is saved
              </h1>
              <p className="mt-2 text-sm text-espresso">
                We couldn&apos;t start payment for it.
              </p>
              {error && (
                <p role="alert" className="mt-4 text-xs text-red-500">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={() => startPayment(orderId)}
                disabled={initializePayment.isPending}
                className="mt-6 flex w-full items-center justify-center rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85 active:scale-95 disabled:opacity-70"
              >
                {initializePayment.isPending ? (
                  <Loader className="h-5 w-5 animate-spin" />
                ) : (
                  "Retry payment"
                )}
              </button>
            </div>
          </div>
          <aside className="w-full lg:w-[38%]">
            <OrderSummary items={orderSnapshot} title="Order summary" />
          </aside>
        </div>
      );
    }

    // Creating the order or starting payment.
    if (phase === "creating-order" || phase === "starting-payment") {
      return (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-sand bg-white/90 p-10 text-center shadow-sm">
          <Loader className="h-8 w-8 animate-spin text-fluorescent-fire" />
          <p className="font-garamond text-lg text-darkout">
            {phase === "creating-order"
              ? "Placing your order…"
              : "Redirecting you to secure payment…"}
          </p>
        </div>
      );
    }

    // Cart still loading.
    if (cartQuery.isLoading) {
      return (
        <div className="flex items-center justify-center gap-3 text-espresso">
          <Loader className="h-5 w-5 animate-spin" />
          <span className="font-garamond text-lg">Loading your cart…</span>
        </div>
      );
    }

    const cartItems = cartQuery.data ?? [];

    // Empty cart.
    if (cartItems.length === 0) {
      return (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-dashed border-sand bg-white/50 p-10 text-center">
          <ShoppingBag className="h-12 w-12 text-elkhound" strokeWidth={1.5} />
          <p className="font-garamond text-lg text-darkout">Your cart is empty</p>
          <Link
            href="/"
            className="mt-2 rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85"
          >
            Browse the collection
          </Link>
        </div>
      );
    }

    // Checkout form + summary.
    return (
      <div className="flex flex-col gap-10 lg:flex-row">
        {/* Shipping form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full rounded-3xl border border-sand bg-white/90 p-6 sm:p-8 lg:flex-1"
        >
          <h2 className="mb-6 font-garamond text-2xl font-medium text-fluorescent-fire">
            Shipping details
          </h2>

          <h3 className="mb-3 font-garamond text-lg text-fluorescent-fire">
            Recipient
          </h3>
          <div className="flex flex-col gap-4 sm:flex-row">
            <FormField
              label="Recipient name"
              value={form.recipient_name}
              onChange={setField("recipient_name")}
              placeholder="Full name"
              required
            />
            <FormField
              label="Phone number"
              type="tel"
              value={form.phone}
              onChange={setField("phone")}
              placeholder="080…"
              required
            />
          </div>

          <h3 className="mb-3 mt-6 font-garamond text-lg text-fluorescent-fire">
            Delivery address
          </h3>
          <div className="flex flex-col gap-4">
            <FormField
              label="Address line 1"
              value={form.first_address}
              onChange={setField("first_address")}
              placeholder="Street address"
              required
            />
            <FormField
              label="Address line 2 (optional)"
              value={form.second_address}
              onChange={setField("second_address")}
              placeholder="Apartment, suite, etc."
            />
            <div className="flex flex-col gap-4 sm:flex-row">
              <FormField
                label="City"
                value={form.city}
                onChange={setField("city")}
                placeholder="City"
                required
              />
              <FormField
                label="State"
                value={form.state}
                onChange={setField("state")}
                placeholder="State"
                required
              />
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <FormField
                label="Postal code"
                value={form.postal_code}
                onChange={setField("postal_code")}
                placeholder="Postal code"
                required
              />
              <FormField
                label="Country"
                value={form.country}
                onChange={setField("country")}
                placeholder="Country"
                required
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 pl-1 text-xs text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-6 flex w-full items-center justify-center rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85 active:scale-95"
          >
            Place order
          </button>
        </form>

        {/* Order summary */}
        <aside className="w-full lg:w-[38%]">
          <OrderSummary items={cartItems} title="Order summary" />
        </aside>
      </div>
    );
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
            Checkout
          </span>
        </nav>
        <h1 className="mb-8 font-garamond text-3xl font-medium text-darkout">
          Checkout
        </h1>
        {content()}
      </section>
    </>
  );
}
