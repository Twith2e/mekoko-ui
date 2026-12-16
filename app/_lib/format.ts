/** Shop formatting helpers — kept in step with the admin's lib/format.ts. */

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

/**
 * Flat delivery fee in naira, added to every order by the backend
 * (order/service.go deliveryFeeKobo). Shown at checkout before the order exists;
 * keep it in step with the backend.
 */
export const DELIVERY_FEE = 5000;

/** Product and cart prices come from the API in naira. */
export function formatNaira(amount: number) {
  return naira.format(amount);
}

/** Swatch colours for the yarn colours used most; unknown names fall back to a neutral. */
const SWATCHES: Record<string, string> = {
  black: "#1f1b18",
  white: "#fbfaf7",
  cream: "#f3e7d3",
  ivory: "#f6f0e1",
  nude: "#d9b49b",
  beige: "#d8c3a5",
  brown: "#7a4e36",
  chocolate: "#4e2f22",
  tan: "#c19a6b",
  wine: "#6d1f2f",
  burgundy: "#7a1f33",
  maroon: "#6b1d24",
  red: "#c0392b",
  pink: "#eaa6b5",
  blush: "#efc3c0",
  lilac: "#c6b0dc",
  purple: "#7e5aa2",
  blue: "#4f6fa8",
  navy: "#24324f",
  sky: "#9cc3e0",
  green: "#4f7a55",
  sage: "#a3b59a",
  olive: "#76733a",
  mustard: "#d2a033",
  yellow: "#ecc94b",
  orange: "#df7b3f",
  terracotta: "#c26a4a",
  grey: "#9a9591",
  gray: "#9a9591",
};

export function swatchFor(color: string) {
  const key = color.trim().toLowerCase();
  if (SWATCHES[key]) return SWATCHES[key];
  const match = Object.keys(SWATCHES).find((name) => key.includes(name));
  return match ? SWATCHES[match] : "#cbbdb4";
}

/**
 * Price after a product's percentage discount, in naira.
 * Mirrors the backend (order/service.go unitPriceAfterDiscount): it works in kobo
 * and rounds down, so this does too.
 */
export function discountedPrice(basePrice: number, discountPercentage: number) {
  if (!discountPercentage) return basePrice;
  const kobo = Math.floor((basePrice * 100 * (100 - discountPercentage)) / 100);
  return kobo / 100;
}

/** A short, readable reference for an order id (the first 8 characters, upper case). */
export const shortOrderId = (id: string) => id.replace(/-/g, "").slice(0, 8).toUpperCase();

/** Order amounts come from the API in kobo. */
export const formatKobo = (kobo: number) => formatNaira(kobo / 100);
