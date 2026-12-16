"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { formatNaira } from "./_lib/format";
import { useCatalogueParams } from "./_lib/hooks/useCatalogueParams";

/**
 * Price slider plus two number boxes. The URL is only updated when the shopper
 * lets go of the slider or leaves a box, so typing doesn't reload the grid on every key.
 */
export const PriceRange = ({
  max,
  selectedMin,
  selectedMax,
}: {
  max: number;
  selectedMin?: number;
  selectedMax?: number;
}) => {
  const { update } = useCatalogueParams();
  const [range, setRange] = useState<[number, number]>([
    Math.min(selectedMin ?? 0, max),
    Math.min(selectedMax ?? max, max),
  ]);
  const step = max > 50000 ? 1000 : 500;

  const commit = ([low, high]: [number, number]) => {
    const lo = Math.max(0, Math.min(low, high));
    const hi = Math.min(max, Math.max(low, high));
    setRange([lo, hi]);
    update((params) => {
      if (lo > 0) params.set("minPrice", String(lo));
      else params.delete("minPrice");
      if (hi < max) params.set("maxPrice", String(hi));
      else params.delete("maxPrice");
    });
  };

  const box = (index: 0 | 1, label: string) => (
    <label className="grid gap-1 text-xs text-espresso">
      {label}
      <span className="flex h-10 items-center rounded-lg border border-sand bg-white px-3 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/40">
        <span className="text-espresso/70">₦</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          step={step}
          value={range[index]}
          onChange={(e) => {
            const next: [number, number] = [...range];
            next[index] = Number(e.target.value) || 0;
            setRange(next);
          }}
          onBlur={() => commit(range)}
          onKeyDown={(e) => e.key === "Enter" && commit(range)}
          className="w-full min-w-0 bg-transparent pl-1 text-sm text-darkout tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
      </span>
    </label>
  );

  return (
    <div>
      <p className="mb-4 text-sm font-medium text-darkout tabular-nums">
        {formatNaira(range[0])} – {formatNaira(range[1])}
        {range[1] === max && "+"}
      </p>
      <Slider
        min={0}
        max={max}
        step={step}
        value={range}
        aria-label="Price range"
        onValueChange={(value) => setRange(value as [number, number])}
        onValueCommitted={(value) => commit(value as [number, number])}
        className="[&_[data-slot=slider-thumb]]:size-[18px] [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-primary [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-sand/70"
      />
      <div className="mt-5 grid grid-cols-2 gap-2">
        {box(0, "Min")}
        {box(1, "Max")}
      </div>
    </div>
  );
};
