"use client";

import { Variant } from "@/app/_lib/types";
import { swatchFor } from "@/app/_lib/format";

type PickerProps = {
  variants: Variant[];
  selected: Variant;
  onSelect: (value: string) => void;
};

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

/** Yarn-colour swatches. A colour with nothing left in any size is shown crossed out. */
export const ColorPicker = ({ variants, selected, onSelect }: PickerProps) => {
  const colors = unique(variants.map((v) => v.color));

  return (
    <fieldset>
      <legend className="text-sm text-espresso">
        Colour: <span className="font-semibold text-darkout capitalize">{selected.color}</span>
      </legend>
      <div className="mt-3 flex flex-wrap gap-3">
        {colors.map((color) => {
          const active = color === selected.color;
          const soldOut = variants
            .filter((v) => v.color === color)
            .every((v) => v.stock_quantity < 1);
          return (
            <button
              key={color}
              type="button"
              onClick={() => onSelect(color)}
              aria-pressed={active}
              aria-label={`${color}${soldOut ? " (sold out)" : ""}`}
              title={color}
              className={`relative size-10 rounded-full ring-offset-2 ring-offset-background transition outline-none focus-visible:ring-4 focus-visible:ring-ring/40 ${
                active ? "ring-2 ring-darkout" : "ring-1 ring-black/10 hover:ring-2 hover:ring-sand"
              }`}
            >
              <span
                className={`absolute inset-0 rounded-full ${soldOut ? "opacity-45" : ""}`}
                style={{ backgroundColor: swatchFor(color) }}
              />
              {soldOut && (
                <span
                  aria-hidden
                  className="absolute top-1/2 left-1/2 h-px w-[130%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-espresso/70"
                />
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};

/** Sizes the chosen colour comes in. With a single size there is nothing to pick, so it is just stated. */
export const SizePicker = ({ variants, selected, onSelect }: PickerProps) => {
  const sameColor = variants.filter((v) => v.color === selected.color);
  const sizes = unique(sameColor.map((v) => v.size));

  if (sizes.length === 0) return null;
  if (sizes.length === 1)
    return (
      <p className="text-sm text-espresso">
        Size: <span className="font-semibold text-darkout capitalize">{sizes[0]}</span>
      </p>
    );

  return (
    <fieldset>
      <legend className="text-sm text-espresso">
        Size: <span className="font-semibold text-darkout capitalize">{selected.size}</span>
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {sizes.map((size) => {
          const active = size === selected.size;
          const soldOut = sameColor
            .filter((v) => v.size === size)
            .every((v) => v.stock_quantity < 1);
          return (
            <button
              key={size}
              type="button"
              onClick={() => onSelect(size)}
              aria-pressed={active}
              className={`h-10 min-w-12 rounded-full border px-4 text-sm font-medium capitalize transition outline-none focus-visible:ring-4 focus-visible:ring-ring/40 ${
                active
                  ? "border-darkout bg-darkout text-white"
                  : "border-sand bg-white text-darkout hover:border-espresso"
              } ${soldOut ? "line-through decoration-1 opacity-55" : ""}`}
            >
              {size}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
