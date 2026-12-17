import { AddToCartRequest, LocalCartItem } from "../types";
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

// ---------------------------------------------------------------------------
// Pending sync queue: server adds that failed (on add-to-cart or on the login
// sync). Each entry holds the quantity of the failed add itself, not the bag
// total, so a retry never double-counts units the server already has. Kept in
// localStorage so the notice survives the redirect after sign-in.

export type PendingSyncEntry = AddToCartRequest;

const PENDING_KEY = "cart:pending-sync";
const EMPTY_PENDING: PendingSyncEntry[] = [];
let pendingCache: { raw: string | null; items: PendingSyncEntry[] } = {
  raw: null,
  items: EMPTY_PENDING,
};

export const getPendingSync = (): PendingSyncEntry[] => {
  if (typeof window === "undefined") return EMPTY_PENDING;
  const raw = localStorage.getItem(PENDING_KEY);
  if (raw !== pendingCache.raw) {
    let items = EMPTY_PENDING;
    try {
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) items = parsed as PendingSyncEntry[];
    } catch {
      // corrupt value — treat as empty
    }
    pendingCache = { raw, items };
  }
  return pendingCache.items;
};

export const getServerPendingSnapshot = (): PendingSyncEntry[] => EMPTY_PENDING;

export const subscribeToPendingSync = (onChange: () => void) => {
  const onStorage = (e: StorageEvent) => {
    if (e.key === PENDING_KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
};

const setPendingSync = (items: PendingSyncEntry[]): void => {
  if (typeof window === "undefined") return;
  if (items.length === 0) localStorage.removeItem(PENDING_KEY);
  else localStorage.setItem(PENDING_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

/** Queue a failed server add, merging with any earlier failure for the same variant. */
export const addPendingSync = (entry: PendingSyncEntry): void => {
  const prev = getPendingSync();
  const existing = prev.find((e) => e.variant_id === entry.variant_id);
  setPendingSync(
    existing
      ? prev.map((e) =>
          e.variant_id === entry.variant_id
            ? { ...e, ...entry, quantity: e.quantity + entry.quantity }
            : e,
        )
      : [...prev, entry],
  );
};

export const clearPendingSync = (): void => setPendingSync([]);

/** Push each entry to the server; any that fail are queued for a later retry. */
const pushToServer = async (
  entries: PendingSyncEntry[],
): Promise<{ failed: number }> => {
  let failed = 0;
  for (const entry of entries) {
    try {
      await addToCart({
        variant_id: entry.variant_id,
        unit_price_at_selection: entry.unit_price_at_selection,
        quantity: entry.quantity,
      });
    } catch {
      failed++;
      addPendingSync(entry);
    }
  }
  return { failed };
};

// Push the locally-stored cart to the server (called on login). A failure on
// one item doesn't abort the rest; failed items go into the pending queue so
// the UI can tell the user and offer a retry.
export const syncLocalCartToServer = (): Promise<{ failed: number }> =>
  pushToServer(getLocalCart());

/** Retry every queued add. Succeeded entries leave the queue; failed ones stay. */
export const retryPendingSync = (): Promise<{ failed: number }> => {
  const entries = getPendingSync();
  clearPendingSync();
  return pushToServer(entries);
};
