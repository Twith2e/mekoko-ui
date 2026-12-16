import { Check } from "lucide-react";
import { DELIVERY_FLOW, deliveryStatus } from "../_lib/status";

/** Where a paid order is on stitching → ready → in transit → delivered. */
export function DeliveryProgress({ status, compact = false }: { status: string; compact?: boolean }) {
  const current = DELIVERY_FLOW.indexOf(status as (typeof DELIVERY_FLOW)[number]);

  if (compact) {
    return (
      <div className="flex gap-1.5" aria-label={`Progress: ${deliveryStatus(status).label}`} role="img">
        {DELIVERY_FLOW.map((step, i) => (
          <span
            key={step}
            className={`h-1.5 flex-1 rounded-full ${i <= current ? "bg-sage" : "bg-sand"}`}
          />
        ))}
      </div>
    );
  }

  return (
    <ol className="grid gap-5 sm:grid-cols-4 sm:gap-3">
      {DELIVERY_FLOW.map((step, i) => {
        const meta = deliveryStatus(step);
        const Icon = meta.icon;
        const done = i < current;
        const active = i === current;
        return (
          <li key={step} className="relative flex gap-4 sm:flex-col sm:gap-3" aria-current={active ? "step" : undefined}>
            {/* connector to the next step */}
            {i < DELIVERY_FLOW.length - 1 && (
              <span
                aria-hidden
                className={`absolute top-10 left-5 h-[calc(100%-1.25rem)] border-l-2 border-dashed sm:top-5 sm:left-12 sm:h-0 sm:w-[calc(100%-2.75rem)] sm:border-t-2 sm:border-l-0 ${
                  i < current ? "border-sage" : "border-sand"
                }`}
              />
            )}
            <span
              className={`relative flex size-10 shrink-0 items-center justify-center rounded-full ${
                done
                  ? "bg-sage text-white"
                  : active
                    ? "bg-primary text-primary-foreground ring-4 ring-primary/15"
                    : "border border-sand bg-white text-espresso/50"
              }`}
            >
              {done ? <Check className="size-5" strokeWidth={2.5} /> : <Icon className="size-[18px]" />}
            </span>
            <div className="pt-1.5 sm:pt-0">
              <p className={`text-sm font-semibold ${i <= current ? "text-darkout" : "text-espresso/70"}`}>{meta.label}</p>
              {active && <p className="mt-0.5 text-sm text-espresso">{meta.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
