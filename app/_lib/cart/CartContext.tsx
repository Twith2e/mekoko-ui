"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LocalCartItem } from "../types";
import { getToken } from "../auth";
import { addToCart } from "../services/cart";
import {
  addPendingSync,
  getLocalCart,
  getPendingSync,
  getServerCartSnapshot,
  getServerPendingSnapshot,
  PendingSyncEntry,
  retryPendingSync,
  subscribeToLocalCart,
  subscribeToPendingSync,
  updateLocalCart,
} from "./storage";

type CartContextValue = {
  items: LocalCartItem[];
  count: number;
  subtotal: number;
  /** Adds to the local bag; when logged in, also saves to the account. `synced` is false if that save failed. */
  addItem: (item: LocalCartItem) => Promise<{ synced: boolean }>;
  /** Adds that reached the local bag but failed to save to the account. */
  pendingSync: PendingSyncEntry[];
  /** Retry the pending adds; resolves with how many still failed. */
  retrySync: () => Promise<{ failed: number }>;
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

  const pendingSync = useSyncExternalStore(
    subscribeToPendingSync,
    getPendingSync,
    getServerPendingSnapshot,
  );
  const queryClient = useQueryClient();

  const addItem = useCallback(
    async (item: LocalCartItem) => {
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

      if (!getToken()) return { synced: true };

      const entry = {
        variant_id: item.variant_id,
        unit_price_at_selection: item.unit_price_at_selection,
        quantity: item.quantity,
      };
      try {
        await addToCart(entry);
        queryClient.invalidateQueries({ queryKey: ["cart"] });
        return { synced: true };
      } catch {
        addPendingSync(entry);
        return { synced: false };
      }
    },
    [queryClient],
  );

  const retrySync = useCallback(async () => {
    const result = await retryPendingSync();
    queryClient.invalidateQueries({ queryKey: ["cart"] });
    return result;
  }, [queryClient]);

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
    () => ({
      items,
      count,
      subtotal,
      addItem,
      pendingSync,
      retrySync,
      removeItem,
      setQuantity,
      clear,
    }),
    [items, count, subtotal, addItem, pendingSync, retrySync, removeItem, setQuantity, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
