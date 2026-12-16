"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { PriceRange } from "./PriceRange";
import { Titlecase } from "@/lib/utils";
import { useAvailableColors } from "./_lib/hooks/useProducts";

const MIN_PRICE = 0;
const MAX_PRICE = 60000;

export const FilterSidebar = ({
  selectedColor,
  priceRange,
}: {
  selectedColor: Array<string>;
  priceRange: [number, number];
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: colors = [], isLoading } = useAvailableColors();

  const handleColorChange = (colorName: string, checked: boolean) => {
    const params = new URLSearchParams(searchParams.toString());

    params.delete("color");

    const current = searchParams.getAll("color");

    const next = checked
      ? [...current, colorName]
      : current.filter((c) => c !== colorName);

    next.forEach((c) => params.append("color", c));

    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div>
      <div className="mb-20">
        <h2 className="products-filter-heading">Color Palette</h2>
        <div className="flex flex-col gap-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-5 w-24 animate-pulse rounded-full bg-sand/50"
              />
            ))
          ) : colors.length === 0 ? (
            <p className="text-sm text-espresso font-sans">
              No colours available.
            </p>
          ) : (
            colors.map((color) => (
              <div
                key={color}
                className="flex items-center gap-2 text-base text-espresso font-sans"
              >
                <Checkbox
                  id={color}
                  checked={selectedColor.includes(color)}
                  onCheckedChange={(checked) =>
                    handleColorChange(color, Boolean(checked))
                  }
                  className="size-5 border-sand data-checked:border-fluorescent-fire data-checked:bg-fluorescent-fire"
                />
                <label htmlFor={color} className="cursor-pointer">
                  {Titlecase(color)}
                </label>
              </div>
            ))
          )}
        </div>
      </div>
      <div>
        <h2 className="products-filter-heading">Price Range</h2>
        <PriceRange
          min={MIN_PRICE}
          max={MAX_PRICE}
          selectedRange={priceRange}
        />
      </div>
    </div>
  );
};
