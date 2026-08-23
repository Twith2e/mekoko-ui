"use client";

import { Variant } from "./_lib/types";

export const ColorPicker = ({
  variants,
  selectedVariant,
  onSelect,
}: {
  variants: Array<Variant>;
  selectedVariant: Variant;
  onSelect: (variant: Variant) => void;
}) => {
  return (
    <div className="mt-12">
      <h2 className="text-elkhound font-garamond">
        COLOR:{" "}
        <span className="uppercase text-darkout">{selectedVariant.color}</span>
      </h2>
      <div className="flex flex-wrap gap-2 mt-3">
        {variants.map((variant) => (
          <button
            key={variant.id}
            onClick={() => onSelect(variant)}
            className={`h-9 w-9 rounded-full border-2 transition-all ring-sand ring-1 ${
              selectedVariant.id === variant.id
                ? "border-darkout scale-110"
                : "border-transparent"
            }`}
            style={{ backgroundColor: variant.color }}
          />
        ))}
      </div>
    </div>
  );
};
