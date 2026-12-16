"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

const naira = (value: number) => `₦${value.toLocaleString()}`;

export const PriceRange = ({
  min = 0,
  max = 2500000,
  selectedRange,
}: {
  min?: number;
  max?: number;
  selectedRange: [number, number];
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [range, setRange] = useState<[number, number]>(
    selectedRange ?? [min, max],
  );

  const pushToUrl = (value: [number, number]) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("minPrice", String(value[0]));
    params.set("maxPrice", String(value[1]));
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleInputChange = (index: 0 | 1, raw: string) => {
    const num = Number(raw);
    if (isNaN(num)) return;
    const next: [number, number] =
      index === 0 ? [num, range[1]] : [range[0], num];
    setRange(next);
    pushToUrl(next);
  };

  return (
    <div className="font-sans mt-8">
      <div className="mb-4 flex justify-between text-xs font-semibold text-fluorescent-fire tabular-nums">
        <span>{naira(range[0])}</span>
        <span>{naira(range[1])}</span>
      </div>
      <Slider
        min={min}
        max={max}
        value={range}
        aria-label="Price range"
        onValueChange={(value) => setRange(value as [number, number])}
        onValueCommitted={(value) => pushToUrl(value as [number, number])}
        className="[&_[data-slot=slider-range]]:bg-fluorescent-fire [&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-fluorescent-fire"
      />
      <div className="flex flex-col sm:flex-row gap-2 mt-8">
        <Input
          type="number"
          aria-label="Minimum price"
          value={range[0]}
          onChange={(e) => handleInputChange(0, e.target.value)}
          className="border-sand text-espresso"
        />
        <Input
          type="number"
          aria-label="Maximum price"
          value={range[1]}
          onChange={(e) => handleInputChange(1, e.target.value)}
          className="border-sand text-espresso"
        />
      </div>
    </div>
  );
};
