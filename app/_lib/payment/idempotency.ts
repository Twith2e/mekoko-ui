// Keying by order id gives "reuse on retry, fresh on a genuinely new attempt"
// for free — a new checkout attempt always produces a new order_id.
export function getOrCreateIdempotencyKey(orderId: string): string {
  if (typeof window === "undefined") return crypto.randomUUID();

  const key = `mekoko_idem_${orderId}`;
  const existing = sessionStorage.getItem(key);
  if (existing) return existing;

  const fresh = crypto.randomUUID();
  sessionStorage.setItem(key, fresh);
  return fresh;
}
