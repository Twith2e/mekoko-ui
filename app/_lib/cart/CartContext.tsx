"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { LocalCartItem } from "../types";
import { getToken } from "../auth";
import { addToCart } from "../services/cart";
import {
  getLocalCart,
  getServerCartSnapshot,
  subscribeToLocalCart,
  updateLocalCart,
} from "./storage";

type CartContextValue = {
  items: LocalCartItem[];
  count: number;
  subtotal: number;
  addItem: (item: LocalCartItem) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  // Read straight from localStorage; the server render (and the first client
  // render, during hydration) sees an empty cart, so the markup matches.
  const items = useSyncExternalStore(
    subscribeToLocalCart,
    getLocalCart,
    getServerCartSnapshot,
  );

  const addItem = useCallback((item: LocalCartItem) => {
    updateLocalCart((prev) => {
      const existing = prev.find((i) => i.variant_id === item.variant_id);
      if (!existing) return [...prev, item];
      const max = item.stock_quantity || Infinity;
      return prev.map((i) =>
        i.variant_id === item.variant_id
          ? {
              ...i,
              unit_price_at_selection: item.unit_price_at_selection,
              stock_quantity: item.stock_quantity,
              quantity: Math.min(max, i.quantity + item.quantity),
            }
          : i,
      );
    });

    // If already logged in, mirror to the server best-effort.
    if (getToken()) {
      addToCart({
        variant_id: item.variant_id,
        unit_price_at_selection: item.unit_price_at_selection,
        quantity: item.quantity,
      }).catch(() => {});
    }
  }, []);

  const removeItem = useCallback((variantId: string) => {
    updateLocalCart((prev) => prev.filter((i) => i.variant_id !== variantId));
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    updateLocalCart((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.variant_id !== variantId)
        : prev.map((i) => (i.variant_id === variantId ? { ...i, quantity } : i)),
    );
  }, []);

  const clear = useCallback(() => updateLocalCart(() => []), []);

  const { count, subtotal } = useMemo(
    () =>
      items.reduce(
        (acc, i) => ({
          count: acc.count + i.quantity,
          subtotal: acc.subtotal + i.unit_price_at_selection * i.quantity,
        }),
        { count: 0, subtotal: 0 },
      ),
    [items],
  );

  const value = useMemo(
    () => ({ items, count, subtotal, addItem, removeItem, setQuantity, clear }),
    [items, count, subtotal, addItem, removeItem, setQuantity, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
