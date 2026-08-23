import { LocalCartItem } from "../types";
import { addToCart } from "../services/cart";

const CART_KEY = "cart";

export const getLocalCart = (): LocalCartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as LocalCartItem[]) : [];
  } catch {
    return [];
  }
};

export const setLocalCart = (items: LocalCartItem[]): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
};

// Push the locally-stored cart to the server (called on login). Best-effort:
// a failure on one item doesn't abort the rest.
export const syncLocalCartToServer = async (): Promise<void> => {
  const items = getLocalCart();
  for (const item of items) {
    try {
      await addToCart({
        variant_id: item.variant_id,
        unit_price_at_selection: item.unit_price_at_selection,
        quantity: item.quantity,
      });
    } catch {
      // ignore — keep syncing remaining items
    }
  }
};
