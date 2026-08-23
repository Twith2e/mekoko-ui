"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { LocalCartItem } from "../types";
import { getToken } from "../auth";
import { addToCart } from "../services/cart";
import { getLocalCart, setLocalCart } from "./storage";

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
  const [items, setItems] = useState<LocalCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage after mount (keeps SSR markup === first client render).
  useEffect(() => {
    setItems(getLocalCart());
    setHydrated(true);
  }, []);

  // Persist on change (only once hydrated, so we don't clobber storage with []).
  useEffect(() => {
    if (hydrated) setLocalCart(items);
  }, [items, hydrated]);

  const addItem = useCallback((item: LocalCartItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.variant_id === item.variant_id);
      if (existing) {
        const max = item.stock_quantity || Infinity;
        return prev.map((i) =>
          i.variant_id === item.variant_id
            ? {
                ...i,
                stock_quantity: item.stock_quantity,
                quantity: Math.min(max, i.quantity + item.quantity),
              }
            : i,
        );
      }
      return [...prev, item];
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
    setItems((prev) => prev.filter((i) => i.variant_id !== variantId));
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.variant_id !== variantId)
        : prev.map((i) =>
            i.variant_id === variantId ? { ...i, quantity } : i,
          ),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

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
