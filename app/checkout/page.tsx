"use client";

import { Check, Loader, Lock, LogIn, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FormField } from "../_components/FormField";
import { PayNowButton } from "../_components/PayNowButton";
import { Navbar } from "../_components/Navbar";
import { getToken } from "../_lib/auth";
import { CartItem, LocalCartItem } from "../_lib/types";
import { useCart } from "../_lib/cart/CartContext";
import { useServerCart } from "../_lib/hooks/useCart";
import { getErrorCode, getErrorMessage } from "../_lib/errors";
import { useProfile } from "../_lib/hooks/useAuth";
import { useCreateOrder } from "../_lib/hooks/useOrder";
import { useInitializePayment } from "../_lib/hooks/usePayment";
import { getOrCreateIdempotencyKey } from "../_lib/payment/idempotency";
import { DELIVERY_FEE, formatNaira, swatchFor } from "../_lib/format";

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
type FieldErrors = Partial<Record<keyof Form, string>>;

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

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];

/** The backend accepts at most 20 of one variant per order. */
const MAX_PER_LINE = 20;

type Phase = "form" | "creating-order" | "starting-payment" | "payment-error";
type SummaryLine = Pick<CartItem, "variant_id" | "name" | "color" | "image_url" | "quantity" | "unit_price_at_selection">;

function validate(form: Form): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.recipient_name.trim()) errors.recipient_name = "Who should we deliver to?";
  const digits = form.phone.replace(/\D/g, "");
  if (!digits) errors.phone = "We need a number the rider can call.";
  else if (digits.length < 10) errors.phone = "That number looks too short.";
  if (!form.first_address.trim()) errors.first_address = "Enter a street address.";
  if (!form.city.trim()) errors.city = "Enter a city or town.";
  if (!form.state.trim()) errors.state = "Enter a state.";
  if (!form.postal_code.trim()) errors.postal_code = "Enter a postal code.";
  if (!form.country.trim()) errors.country = "Enter a country.";
  return errors;
}

const noopSubscribe = () => () => {};

export default function CheckoutPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { items: localItems, clear: clearLocalCart } = useCart();
  const { data: profile } = useProfile();
  const cartQuery = useServerCart();
  const createOrder = useCreateOrder();
  const initializePayment = useInitializePayment();

  // null during the server render, then whether a token is stored.
  const signedIn = useSyncExternalStore<boolean | null>(
    noopSubscribe,
    () => !!getToken(),
    () => null,
  );

  // recipient_name stays null until edited, so it can fall back to the profile name.
  const [form, setForm] = useState<Omit<Form, "recipient_name"> & { recipient_name: string | null }>({
    ...emptyForm,
    recipient_name: null,
  });
  const values: Form = { ...form, recipient_name: form.recipient_name ?? profile?.name ?? "" };
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<Phase>("form");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderSnapshot, setOrderSnapshot] = useState<SummaryLine[] | null>(null);

  const setField = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (fieldErrors[key]) setFieldErrors((errs) => ({ ...errs, [key]: undefined }));
    if (error) setError("");
  };

  const field = (key: keyof Form) => ({
    value: values[key],
    onChange: setField(key),
    error: fieldErrors[key],
  });

  async function startPayment(id: string) {
    setPhase("starting-payment");
    setError("");
    try {
      const res = await initializePayment.mutateAsync({
        order_public_id: id,
        email: profile?.email ?? "",
        idempotency_key: getOrCreateIdempotencyKey(id),
      });
      sessionStorage.setItem(
        "mekoko_last_order",
        JSON.stringify({ order_id: id, reference: res.reference }),
      );
      window.location.assign(res.authorization_url);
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

    const errors = validate(values);
    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      document.getElementById(`checkout-${firstInvalid}`)?.focus();
      return;
    }

    const cartItems = cartQuery.data ?? [];
    if (cartItems.length === 0) {
      setError("Your bag is empty.");
      return;
    }

    setPhase("creating-order");
    try {
      const res = await createOrder.mutateAsync({
        order: cartItems.map((i) => ({
          variant_id: i.variant_id,
          quantity: Math.min(MAX_PER_LINE, i.quantity),
        })),
        recipient_name: values.recipient_name.trim(),
        phone: values.phone.trim(),
        first_address: values.first_address.trim(),
        second_address: values.second_address.trim() || undefined,
        city: values.city.trim(),
        state: values.state.trim(),
        postal_code: values.postal_code.trim(),
        country: values.country.trim(),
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

  const step = phase === "form" ? 2 : 3;

  const content = () => {
    if (signedIn === null) return <CheckoutSkeleton />;

    if (!signedIn) {
      return (
        <Layout summary={localItems.length > 0 && <OrderSummary items={localItems} />}>
          <Panel className="text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-strawberry-dust">
              <LogIn className="size-6 text-fluorescent-fire" />
            </div>
            <h2 className="mt-5 font-garamond text-3xl font-medium text-darkout">
              Sign in to check out
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-espresso">
              Your bag is saved on this device. Sign in and it comes with you.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/auth/login?next=/checkout"
                className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex h-12 items-center justify-center rounded-full border border-sand bg-white px-7 text-sm font-semibold text-darkout transition hover:border-espresso/40"
              >
                Create an account
              </Link>
            </div>
          </Panel>
        </Layout>
      );
    }

    // Order created, but payment failed to start: retry without recreating the order.
    if (phase === "payment-error" && orderId && orderSnapshot) {
      return (
        <Layout summary={<OrderSummary items={orderSnapshot} />}>
          <Panel className="text-center">
            <h2 className="font-garamond text-3xl font-medium text-darkout">Your order is saved</h2>
            <p className="mx-auto mt-2 max-w-sm text-espresso">
              We couldn&apos;t open the payment page. Nothing has been charged, so it&apos;s
              safe to try again.
            </p>
            {error && (
              <p className="mx-auto mt-5 max-w-sm rounded-xl bg-tone-danger-bg px-4 py-3 text-sm text-tone-danger">
                {error}
              </p>
            )}
            <PayNowButton orderId={orderId} label="Retry payment" className="mx-auto mt-7 max-w-xs" />
            <p className="mt-4 text-sm">
              <Link href={`/orders/${orderId}`} className="text-espresso underline underline-offset-4 hover:text-darkout">
                View the order instead
              </Link>
            </p>
          </Panel>
        </Layout>
      );
    }

    if (phase === "creating-order" || phase === "starting-payment") {
      return (
        <Panel className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
          <Loader className="size-8 animate-spin text-primary" />
          <p className="font-garamond text-2xl text-darkout">
            {phase === "creating-order" ? "Placing your order…" : "Taking you to Paystack…"}
          </p>
          <p className="text-sm text-espresso">Please don&apos;t close this page.</p>
        </Panel>
      );
    }

    if (cartQuery.isLoading) return <CheckoutSkeleton />;

    if (cartQuery.isError) {
      return (
        <Panel className="mx-auto max-w-md text-center">
          <p className="font-garamond text-2xl text-darkout">We couldn&apos;t load your bag</p>
          <p className="mt-2 text-sm text-espresso">{getErrorMessage(cartQuery.error, "Please try again.")}</p>
          <button
            type="button"
            onClick={() => cartQuery.refetch()}
            className="mt-6 inline-flex h-11 items-center rounded-full border border-sand bg-white px-6 text-sm font-semibold text-darkout hover:border-espresso/40"
          >
            Try again
          </button>
        </Panel>
      );
    }

    const cartItems = cartQuery.data ?? [];

    if (cartItems.length === 0) {
      return (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-sand p-10 text-center">
          <ShoppingBag className="size-12 text-espresso/50" strokeWidth={1.5} />
          <p className="font-garamond text-2xl text-darkout">Your bag is empty</p>
          <p className="text-sm text-espresso">Find something you love, then come back here.</p>
          <Link
            href="/"
            className="mt-3 inline-flex h-12 items-center rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            Browse the collection
          </Link>
        </div>
      );
    }

    const total = subtotalOf(cartItems) + DELIVERY_FEE;

    return (
      <Layout summary={<OrderSummary items={cartItems} />}>
        <form onSubmit={handleSubmit} noValidate>
          <Panel>
            {profile?.email && (
              <p className="mb-7 rounded-xl bg-orange-albedo px-4 py-3 text-sm text-espresso">
                Ordering as <span className="font-semibold text-darkout">{profile.email}</span>
              </p>
            )}

            <FormSection title="Who's receiving it">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="checkout-recipient_name" label="Full name" autoComplete="name" required {...field("recipient_name")} />
                <FormField
                  id="checkout-phone"
                  label="Phone number"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="0801 234 5678"
                  hint="For the delivery rider."
                  required
                  {...field("phone")}
                />
              </div>
            </FormSection>

            <FormSection title="Where to deliver" className="mt-9">
              <div className="grid gap-4">
                <FormField id="checkout-first_address" label="Street address" autoComplete="address-line1" required {...field("first_address")} />
                <FormField
                  id="checkout-second_address"
                  label="Apartment, landmark, etc. (optional)"
                  autoComplete="address-line2"
                  {...field("second_address")}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id="checkout-city" label="City or town" autoComplete="address-level2" required {...field("city")} />
                  <FormField
                    id="checkout-state"
                    label="State"
                    autoComplete="address-level1"
                    list="checkout-states"
                    required
                    {...field("state")}
                  />
                  <datalist id="checkout-states">
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id="checkout-postal_code" label="Postal code" autoComplete="postal-code" inputMode="numeric" required {...field("postal_code")} />
                  <FormField id="checkout-country" label="Country" autoComplete="country-name" required {...field("country")} />
                </div>
              </div>
            </FormSection>

            {error && (
              <p role="alert" className="mt-6 rounded-xl bg-tone-danger-bg px-4 py-3 text-sm text-tone-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-8 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-[0.95rem] font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.99]"
            >
              <Lock size={16} /> Continue to payment · {formatNaira(total)}
            </button>
            <p className="mt-3 text-center text-xs text-espresso">
              You&apos;ll pay securely on Paystack. Your order is saved first, so you can retry
              if payment is interrupted.
            </p>
          </Panel>
        </form>
      </Layout>
    );
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-orange-albedo px-4 pt-24 pb-20 font-sans sm:px-6 lg:px-12 lg:pt-28">
        <div className="mx-auto max-w-6xl">
          <CheckoutSteps current={step} />
          <h1 className="mt-6 mb-8 font-garamond text-4xl font-medium text-darkout sm:text-5xl">Checkout</h1>
          {content()}
        </div>
      </main>
    </>
  );
}

const subtotalOf = (items: SummaryLine[]) =>
  items.reduce((sum, i) => sum + i.unit_price_at_selection * i.quantity, 0);

function Layout({ children, summary }: { children: React.ReactNode; summary?: React.ReactNode }) {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
      <div className="min-w-0">{children}</div>
      {summary && <aside className="lg:sticky lg:top-24">{summary}</aside>}
    </div>
  );
}

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl border border-sand bg-white p-6 shadow-[0_1px_2px_rgb(43_33_29/0.04)] sm:p-9 ${className}`}>
      {children}
    </div>
  );
}

function FormSection({ title, className = "", children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <fieldset className={className}>
      <legend className="mb-4 font-garamond text-2xl font-medium text-darkout">{title}</legend>
      {children}
    </fieldset>
  );
}

const STEPS = ["Bag", "Delivery", "Payment"];

function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 text-sm sm:gap-3" aria-label="Checkout progress">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={active ? "step" : undefined}>
            {i > 0 && <span aria-hidden className="h-px w-6 border-t border-dashed border-espresso/40 sm:w-12" />}
            <span
              className={`flex size-7 items-center justify-center rounded-full text-xs font-semibold ${
                done
                  ? "bg-sage text-white"
                  : active
                    ? "bg-primary text-primary-foreground"
                    : "border border-sand bg-white text-espresso"
              }`}
            >
              {done ? <Check size={14} strokeWidth={3} /> : n}
            </span>
            <span className={active ? "font-semibold text-darkout" : "text-espresso"}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function OrderSummary({ items }: { items: Array<SummaryLine | LocalCartItem> }) {
  const subtotal = subtotalOf(items);
  const count = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <div className="rounded-3xl border border-sand bg-white p-6 sm:p-7">
      <h2 className="font-garamond text-2xl font-medium text-darkout">
        Your bag <span className="text-lg text-espresso">({count})</span>
      </h2>
      <ul className="mt-5 flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.variant_id} className="flex items-center gap-4">
            <div className="relative size-16 shrink-0">
              <div className="relative size-16 overflow-hidden rounded-xl bg-parchment">
                {item.image_url && (
                  <Image src={item.image_url} alt="" fill sizes="64px" className="object-cover" />
                )}
              </div>
              <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-darkout text-[0.65rem] font-semibold text-white">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-darkout">{item.name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-espresso capitalize">
                <span
                  className="size-3 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: swatchFor(item.color) }}
                  aria-hidden
                />
                {item.color}
              </p>
            </div>
            <span className="shrink-0 text-sm font-semibold text-darkout tabular-nums">
              {formatNaira(item.unit_price_at_selection * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-6 space-y-2.5 border-t border-dashed border-sand pt-5 text-sm">
        <div className="flex justify-between text-espresso">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatNaira(subtotal)}</dd>
        </div>
        <div className="flex justify-between text-espresso">
          <dt>Delivery</dt>
          <dd className="tabular-nums">{formatNaira(DELIVERY_FEE)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-sand pt-3.5">
          <dt className="font-garamond text-xl text-darkout">Total</dt>
          <dd className="text-xl font-semibold text-darkout tabular-nums">
            {formatNaira(subtotal + DELIVERY_FEE)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="grid animate-pulse gap-8 lg:grid-cols-[1fr_380px] lg:gap-12" aria-busy="true">
      <div className="h-[560px] rounded-3xl bg-white/70" />
      <div className="h-80 rounded-3xl bg-white/70" />
    </div>
  );
}
