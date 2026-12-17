"use client";

import { AlertTriangle, Loader2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Titlecase } from "@/lib/utils";
import { cn } from "@/lib/cn";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "../_lib/cart/CartContext";
import { getErrorMessage } from "../_lib/errors";
import { DELIVERY_FEE, formatNaira, swatchFor } from "../_lib/format";
import {
  useDecrementCartItem,
  useIncrementCartItem,
  useRemoveCartItem,
  useServerCart,
} from "../_lib/hooks/useCart";
import { CartItem } from "../_lib/types";

// No stock info comes back from GET /v1/cart, so the authenticated view can't
// enforce a real per-variant cap — softly bound at the order line's own limit
// (Order.Quantity lte=20) and let the backend reject anything it can't fulfil.
const SOFT_MAX_QUANTITY = 20;

type DrawerLine = {
  key: string;
  name: string;
  color: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  canIncrement: boolean;
  canDecrement: boolean;
  isMutating: boolean;
  onRemove: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
};

export const CartDrawer = ({
  open,
  onOpenChange,
  isAuthed,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAuthed: boolean;
}) => {
  const local = useCart();
  const serverCart = useServerCart();
  const { refetch: refetchServerCart } = serverCart;
  const removeCartItem = useRemoveCartItem();
  const incrementCartItem = useIncrementCartItem();
  const decrementCartItem = useDecrementCartItem();

  const [error, setError] = useState("");
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const errorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showError = (message: string) => {
    setError(message);
    if (errorTimer.current) clearTimeout(errorTimer.current);
    errorTimer.current = setTimeout(() => setError(""), 3000);
  };

  // Refetch the server cart every time the drawer opens, so it always reflects
  // the backend rather than a possibly-stale cache.
  useEffect(() => {
    if (open && isAuthed) refetchServerCart();
  }, [open, isAuthed, refetchServerCart]);

  async function handleRetrySync() {
    setRetrying(true);
    try {
      const { failed } = await local.retrySync();
      if (failed > 0) {
        showError(
          `Still couldn't save ${failed} item${failed === 1 ? "" : "s"}. Please try again in a moment.`,
        );
      }
    } catch (err) {
      showError(getErrorMessage(err, "Couldn't save your bag. Please try again."));
    } finally {
      setRetrying(false);
    }
  }

  const unsyncedCount = local.pendingSync.reduce((sum, e) => sum + e.quantity, 0);

  async function handleRemove(item: CartItem) {
    setPendingKey(item.id);
    try {
      await removeCartItem.mutateAsync(item.id);
    } catch (err) {
      showError(getErrorMessage(err, "Couldn't remove that item."));
    } finally {
      setPendingKey(null);
    }
  }

  async function handleIncrement(item: CartItem) {
    setPendingKey(item.id);
    try {
      await incrementCartItem.mutateAsync({
        variant_id: item.variant_id,
        unit_price_at_selection: item.unit_price_at_selection,
      });
    } catch (err) {
      showError(getErrorMessage(err, "Couldn't add another — check stock."));
    } finally {
      setPendingKey(null);
    }
  }

  async function handleDecrement(item: CartItem) {
    setPendingKey(item.id);
    try {
      await decrementCartItem.mutateAsync({
        cartItemId: item.id,
        variantId: item.variant_id,
        unitPrice: item.unit_price_at_selection,
        newQuantity: item.quantity - 1,
      });
    } catch (err) {
      showError(getErrorMessage(err, "Couldn't update the quantity."));
    } finally {
      setPendingKey(null);
    }
  }

  const lines: DrawerLine[] = isAuthed
    ? (serverCart.data ?? []).map((item) => ({
        key: item.id,
        name: item.name,
        color: item.color,
        imageUrl: item.image_url,
        quantity: item.quantity,
        unitPrice: item.unit_price_at_selection,
        canIncrement: item.quantity < SOFT_MAX_QUANTITY,
        canDecrement: item.quantity > 1,
        isMutating: pendingKey === item.id,
        onRemove: () => handleRemove(item),
        onIncrement: () => handleIncrement(item),
        onDecrement: () => handleDecrement(item),
      }))
    : local.items.map((item) => ({
        key: item.variant_id,
        name: item.name,
        color: item.color,
        imageUrl: item.image_url,
        quantity: item.quantity,
        unitPrice: item.unit_price_at_selection,
        canIncrement: item.quantity < (item.stock_quantity || Infinity),
        canDecrement: item.quantity > 1,
        isMutating: false,
        onRemove: () => local.removeItem(item.variant_id),
        onIncrement: () =>
          local.setQuantity(
            item.variant_id,
            Math.min(item.stock_quantity || Infinity, item.quantity + 1),
          ),
        onDecrement: () =>
          local.setQuantity(item.variant_id, item.quantity - 1),
      }));

  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const loadingServerCart =
    isAuthed && serverCart.isLoading && !serverCart.data;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="gap-0 bg-sugar-milk p-0 font-sans data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b border-sand px-6 py-5">
          <SheetTitle className="font-garamond text-3xl font-medium text-darkout">
            Your bag
          </SheetTitle>
          <SheetDescription className="text-espresso">
            {count > 0
              ? `${count} handmade piece${count === 1 ? "" : "s"}`
              : "Nothing in here yet"}
          </SheetDescription>
        </SheetHeader>

        {isAuthed && unsyncedCount > 0 && (
          <div
            role="alert"
            className="mx-6 mt-4 flex items-start gap-3 rounded-lg bg-tone-warning-bg px-3 py-2.5 text-xs text-tone-warning"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p className="flex-1">
              {unsyncedCount} item{unsyncedCount === 1 ? "" : "s"} in your bag
              didn&apos;t save to your account, so {unsyncedCount === 1 ? "it" : "they"}
              {" "}won&apos;t show here or at checkout yet.
            </p>
            <button
              type="button"
              onClick={handleRetrySync}
              disabled={retrying}
              className="inline-flex shrink-0 items-center gap-1 font-semibold underline underline-offset-2 disabled:opacity-60"
            >
              {retrying && <Loader2 className="size-3 animate-spin" />}
              {retrying ? "Retrying…" : "Retry"}
            </button>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mx-6 mt-4 rounded-lg bg-tone-danger-bg px-3 py-2 text-xs text-tone-danger"
          >
            {error}
          </p>
        )}

        {loadingServerCart ? (
          <div className="flex flex-1 items-center justify-center gap-2 px-6 text-sm text-espresso">
            <Loader2 className="size-4 animate-spin" /> Gathering your bag…
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <div className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ring/60 px-6 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-strawberry-dust text-fluorescent-fire">
                <ShoppingBag className="size-5" strokeWidth={1.75} />
              </span>
              <p className="font-garamond text-2xl text-darkout">
                Your bag is empty
              </p>
              <p className="max-w-60 text-sm text-espresso">
                Every piece is crocheted by hand — find one you love.
              </p>
              <Link
                href="/"
                onClick={() => onOpenChange(false)}
                className="mt-2 inline-flex h-10 items-center rounded-full border border-sand bg-white px-5 text-sm font-medium text-darkout transition-colors hover:border-fluorescent-fire hover:text-fluorescent-fire"
              >
                Browse the collection
              </Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-sand/70 overflow-y-auto px-6">
              {lines.map((line) => (
                <li
                  key={line.key}
                  className={cn(
                    "flex gap-4 py-5 transition-opacity",
                    line.isMutating && "opacity-60",
                  )}
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-sand/40">
                    {line.imageUrl && (
                      <Image
                        src={line.imageUrl}
                        alt={line.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-garamond text-lg leading-snug font-medium text-darkout">
                        {line.name}
                      </p>
                      <button
                        type="button"
                        onClick={line.onRemove}
                        disabled={line.isMutating}
                        aria-label={`Remove ${line.name}`}
                        className="-mr-1 rounded-full p-1 text-elkhound transition-colors hover:bg-strawberry-dust hover:text-fluorescent-fire disabled:opacity-40"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-espresso">
                      <span
                        className="size-3 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: swatchFor(line.color) }}
                      />
                      {Titlecase(line.color)}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex h-9 items-center rounded-full border border-sand bg-white">
                        <button
                          type="button"
                          onClick={line.onDecrement}
                          aria-label={`One fewer ${line.name}`}
                          disabled={!line.canDecrement || line.isMutating}
                          className="flex h-full w-9 items-center justify-center text-espresso hover:text-fluorescent-fire disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-espresso"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span
                          aria-live="polite"
                          className="min-w-6 text-center text-sm font-semibold text-darkout tabular-nums"
                        >
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={line.onIncrement}
                          aria-label={`One more ${line.name}`}
                          disabled={!line.canIncrement || line.isMutating}
                          className="flex h-full w-9 items-center justify-center text-espresso hover:text-fluorescent-fire disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-espresso"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-darkout tabular-nums">
                        {formatNaira(line.unitPrice * line.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <SheetFooter className="gap-3 border-t border-sand bg-white/60 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="font-garamond text-xl text-darkout">
                  Subtotal
                </span>
                <span className="text-xl font-semibold text-darkout tabular-nums">
                  {formatNaira(subtotal)}
                </span>
              </div>
              <p className="-mt-1 text-xs text-espresso">
                Plus {formatNaira(DELIVERY_FEE)} delivery, added at checkout.
              </p>
              <Link
                href="/checkout"
                onClick={() => onOpenChange(false)}
                className="flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:translate-y-px"
              >
                Checkout
              </Link>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="text-sm font-medium text-espresso underline-offset-4 hover:text-fluorescent-fire hover:underline"
              >
                Continue shopping
              </button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
