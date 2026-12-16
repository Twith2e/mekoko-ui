import {
  CheckCircle2,
  CircleDashed,
  CircleX,
  Clock,
  PackageCheck,
  Scissors,
  TriangleAlert,
  Truck,
  type LucideIcon,
} from "lucide-react";

/**
 * Order status language for shoppers. Labels and tones match the admin's
 * lib/status.ts (see DESIGN.md, "Order status language"); the descriptions are
 * written for the customer rather than the shop.
 */
export type Tone = "success" | "warning" | "info" | "violet" | "danger" | "neutral";

export type StatusMeta = {
  label: string;
  description: string;
  tone: Tone;
  icon: LucideIcon;
};

export const DELIVERY_STATUS: Record<string, StatusMeta> = {
  stitching: {
    label: "Stitching",
    description: "Your piece is being crocheted by hand.",
    tone: "warning",
    icon: Scissors,
  },
  yarn_ready: {
    label: "Ready to ship",
    description: "Finished, packed and waiting for the courier.",
    tone: "info",
    icon: PackageCheck,
  },
  in_transit: {
    label: "In transit",
    description: "On its way to you with the courier.",
    tone: "violet",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    description: "Delivered. We hope you love it!",
    tone: "success",
    icon: CheckCircle2,
  },
  tangled: {
    label: "Tangled",
    description: "We've hit a snag with this order and will be in touch.",
    tone: "danger",
    icon: TriangleAlert,
  },
  cancelled: {
    label: "Cancelled",
    description: "This order was cancelled.",
    tone: "neutral",
    icon: CircleX,
  },
};

/** The happy path, in order. */
export const DELIVERY_FLOW = ["stitching", "yarn_ready", "in_transit", "delivered"] as const;

export const PAYMENT_STATUS: Record<string, StatusMeta> = {
  success: {
    label: "Paid",
    description: "Payment confirmed.",
    tone: "success",
    icon: CheckCircle2,
  },
  pending: {
    label: "Awaiting payment",
    description: "This order hasn't been paid for yet.",
    tone: "warning",
    icon: Clock,
  },
  failed: {
    label: "Not paid",
    description: "This order was closed without payment.",
    tone: "danger",
    icon: CircleX,
  },
};

export const TONE_CLASSES: Record<Tone, string> = {
  success: "bg-tone-success-bg text-tone-success",
  warning: "bg-tone-warning-bg text-tone-warning",
  info: "bg-tone-info-bg text-tone-info",
  violet: "bg-tone-violet-bg text-tone-violet",
  danger: "bg-tone-danger-bg text-tone-danger",
  neutral: "bg-tone-neutral-bg text-tone-neutral",
};

function fallback(status: string): StatusMeta {
  const label = status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ");
  return { label, description: "", tone: "neutral", icon: CircleDashed };
}

export const deliveryStatus = (s: string) => DELIVERY_STATUS[s] ?? fallback(s);
export const paymentStatus = (s: string) => PAYMENT_STATUS[s] ?? fallback(s);

/**
 * What the shopper should read first: an unpaid order is about payment,
 * a paid one is about where the piece is.
 */
export function headlineStatus(order: { payment_status: string; delivery_status: string }) {
  if (order.delivery_status === "cancelled") return deliveryStatus("cancelled");
  if (order.payment_status !== "success") return paymentStatus(order.payment_status);
  return deliveryStatus(order.delivery_status);
}
