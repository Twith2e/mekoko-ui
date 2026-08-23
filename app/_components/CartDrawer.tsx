"use client";

import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Titlecase } from "@/lib/utils";
import { useCart } from "../_lib/cart/CartContext";
import { getErrorMessage } from "../_lib/errors";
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
  onClose,
  isAuthed,
}: {
  open: boolean;
  onClose: () => void;
  isAuthed: boolean;
}) => {
  const local = useCart();
  const serverCart = useServerCart();
  const removeCartItem = useRemoveCartItem();
  const incrementCartItem = useIncrementCartItem();
  const decrementCartItem = useDecrementCartItem();

  const [error, setError] = useState("");
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const errorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showError = (message: string) => {
    setError(message);
    if (errorTimer.current) clearTimeout(errorTimer.current);
    errorTimer.current = setTimeout(() => setError(""), 3000);
  };

  // Refetch the server cart every time the drawer opens, so it always reflects
  // the backend rather than a possibly-stale cache.
  useEffect(() => {
    if (open && isAuthed) serverCart.refetch();
  }, [open, isAuthed, serverCart.refetch]);

  // Lock background scroll and allow Escape to close while open.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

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
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-darkout/40 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        aria-label="Cart"
        className={`fixed right-0 top-0 z-[70] flex h-full w-96 max-w-[90%] flex-col bg-sugar-milk shadow-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-sand px-6 py-4">
          <h2 className="font-garamond text-2xl font-medium text-fluorescent-fire">
            Your Cart {count > 0 && `(${count})`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="text-espresso transition-colors hover:text-fluorescent-fire"
          >
            <X size={22} />
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mx-6 mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600"
          >
            {error}
          </p>
        )}

        {loadingServerCart ? (
          <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-espresso">
            Loading your cart…
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="h-12 w-12 text-elkhound" strokeWidth={1.5} />
            <p className="font-garamond text-lg text-darkout">
              Your cart is empty
            </p>
            <p className="text-sm text-espresso">
              Add some handmade pieces to get started.
            </p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <ul className="flex flex-col gap-5">
                {lines.map((line) => (
                  <li key={line.key} className="flex gap-4">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand/40">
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

                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-garamond text-base font-medium text-darkout">
                          {line.name}
                        </p>
                        <button
                          type="button"
                          onClick={line.onRemove}
                          disabled={line.isMutating}
                          aria-label={`Remove ${line.name}`}
                          className="text-elkhound transition-colors hover:text-fluorescent-fire disabled:opacity-40"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-espresso">
                        {Titlecase(line.color)}
                      </p>

                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center gap-3 rounded-full border border-sand px-2 py-1">
                          <button
                            type="button"
                            onClick={line.onDecrement}
                            aria-label="Decrease quantity"
                            disabled={!line.canDecrement || line.isMutating}
                            className="text-espresso hover:text-fluorescent-fire disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-espresso"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="min-w-4 text-center text-sm text-darkout">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={line.onIncrement}
                            aria-label="Increase quantity"
                            disabled={!line.canIncrement || line.isMutating}
                            className="text-espresso hover:text-fluorescent-fire disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-espresso"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="font-sans text-sm font-medium text-fluorescent-fire">
                          {`₦${(line.unitPrice * line.quantity).toLocaleString()}`}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-sand px-6 py-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-garamond text-lg text-darkout">
                  Subtotal
                </span>
                <span className="font-sans text-lg font-medium text-fluorescent-fire">
                  {`₦${subtotal.toLocaleString()}`}
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={onClose}
                className="block w-full rounded-full bg-fluorescent-fire px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85 active:scale-95"
              >
                Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
};
