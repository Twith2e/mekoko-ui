const keyFor = (orderId: string) => `mekoko_idem_${orderId}`;

// Keying by order id gives "reuse on retry, fresh on a genuinely new attempt"
// for free — a new checkout attempt always produces a new order_id.
export function getOrCreateIdempotencyKey(orderId: string): string {
  if (typeof window === "undefined") return crypto.randomUUID();

  const existing = sessionStorage.getItem(keyFor(orderId));
  if (existing) return existing;
  return newIdempotencyKey(orderId);
}

/**
 * A fresh key for another payment attempt on the same order. The backend
 * refuses a key whose attempt has already finished (failed or abandoned), and
 * while an attempt is still open it returns that attempt whatever the key, so
 * a retry is always safe with a new one.
 */
export function newIdempotencyKey(orderId: string): string {
  const fresh = crypto.randomUUID();
  if (typeof window !== "undefined") sessionStorage.setItem(keyFor(orderId), fresh);
  return fresh;
}
