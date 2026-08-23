"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getToken } from "../auth";
import { addToCart, getCart, removeFromCart } from "../services/cart";

// Server-authoritative cart (GET /v1/cart), distinct from the local-first cart
// context (`useCart` in `app/_lib/cart/CartContext.tsx`). Used where the
// backend's own view of the cart must be the source of truth — e.g. building
// the order payload at checkout, or the cart drawer for logged-in users.
export const useServerCart = () =>
  useQuery({
    queryKey: ["cart"],
    queryFn: getCart,
    enabled: typeof window !== "undefined" && !!getToken(),
  });

export const useRemoveCartItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeFromCart,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
};

// POST /v1/cart/add is additive (confirmed live: adding qty 2 then 5 to the same
// variant results in 7, not 5), so "+1" is just a plain add.
export const useIncrementCartItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      variant_id: string;
      unit_price_at_selection: number;
    }) => addToCart({ ...payload, quantity: 1 }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
};

// There's no decrement/set-quantity endpoint, and /cart/add requires quantity > 0
// (so a negative delta is rejected) — decreasing is emulated as remove, then
// re-add at the lower quantity (skipped entirely if the result would be zero).
export const useDecrementCartItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      cartItemId,
      variantId,
      unitPrice,
      newQuantity,
    }: {
      cartItemId: string;
      variantId: string;
      unitPrice: number;
      newQuantity: number;
    }) => {
      await removeFromCart(cartItemId);
      if (newQuantity > 0) {
        await addToCart({
          variant_id: variantId,
          unit_price_at_selection: unitPrice,
          quantity: newQuantity,
        });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
};
