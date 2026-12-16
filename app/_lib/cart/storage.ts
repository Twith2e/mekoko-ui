import { LocalCartItem } from "../types";
import { addToCart } from "../services/cart";

const CART_KEY = "cart";
const CHANGE_EVENT = "mekoko:cart-change";
const EMPTY: LocalCartItem[] = [];

function parse(raw: string | null): LocalCartItem[] {
  if (!raw) return EMPTY;
  try {
    const items = JSON.parse(raw);
    return Array.isArray(items) ? (items as LocalCartItem[]) : EMPTY;
  } catch {
    return EMPTY;
  }
}

// The local cart is an external store over localStorage, read with
// useSyncExternalStore. The snapshot is cached by its raw string so the same
// array comes back until the stored value actually changes.
let cache: { raw: string | null; items: LocalCartItem[] } = { raw: null, items: EMPTY };

export const getLocalCart = (): LocalCartItem[] => {
  if (typeof window === "undefined") return EMPTY;
  const raw = localStorage.getItem(CART_KEY);
  if (raw !== cache.raw) cache = { raw, items: parse(raw) };
  return cache.items;
};

/** The server render has no localStorage, so it always sees an empty cart. */
export const getServerCartSnapshot = (): LocalCartItem[] => EMPTY;

export const subscribeToLocalCart = (onChange: () => void) => {
  // "storage" fires when another tab changes the cart.
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
};

export const setLocalCart = (items: LocalCartItem[]): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export const updateLocalCart = (
  update: (items: LocalCartItem[]) => LocalCartItem[],
): void => setLocalCart(update(getLocalCart()));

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
