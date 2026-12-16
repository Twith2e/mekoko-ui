"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Titlecase } from "@/lib/utils";
import { PriceRange } from "./PriceRange";
import { useCatalogueFacets } from "./_lib/hooks/useProducts";
import { useCatalogueParams } from "./_lib/hooks/useCatalogueParams";
import { swatchFor } from "./_lib/format";

const heading =
  "mb-4 font-sans text-xs font-semibold tracking-[0.14em] text-fluorescent-fire uppercase";

/** Colour and price filters. Reads and writes the URL, so it works in the sidebar and the mobile drawer alike. */
export const FilterSidebar = () => {
  const { searchParams, update } = useCatalogueParams();
  const { data: facets, isLoading } = useCatalogueFacets();

  const selectedColors = searchParams.getAll("color");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const hasFilters = selectedColors.length > 0 || minPrice || maxPrice;

  const toggleColor = (color: string, checked: boolean) =>
    update((params) => {
      const next = checked
        ? [...selectedColors, color]
        : selectedColors.filter((c) => c !== color);
      params.delete("color");
      next.forEach((c) => params.append("color", c));
    });

  const clearAll = () =>
    update((params) => {
      params.delete("color");
      params.delete("minPrice");
      params.delete("maxPrice");
    });

  return (
    <div className="grid gap-10 font-sans">
      <section>
        <h2 className={heading}>Colour</h2>
        {isLoading ? (
          <div className="grid gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-5 w-28 animate-pulse rounded-full bg-sand/50" />
            ))}
          </div>
        ) : !facets?.colors.length ? (
          <p className="text-sm text-espresso">No colours available.</p>
        ) : (
          <ul className="grid gap-1">
            {facets.colors.map((color) => {
              const id = `color-${color}`;
              const checked = selectedColors.includes(color);
              return (
                <li key={color}>
                  <label
                    htmlFor={id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-[0.95rem] text-espresso transition-colors hover:bg-strawberry-dust/70 has-data-checked:text-darkout"
                  >
                    <Checkbox
                      id={id}
                      checked={checked}
                      onCheckedChange={(value) => toggleColor(color, Boolean(value))}
                      className="size-[18px] border-sand bg-white data-checked:border-primary data-checked:bg-primary"
                    />
                    <span
                      className="size-4 shrink-0 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: swatchFor(color) }}
                    />
                    {Titlecase(color)}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h2 className={heading}>Price</h2>
        {facets ? (
          <PriceRange
            key={`${facets.maxPrice}|${minPrice}|${maxPrice}`}
            max={facets.maxPrice}
            selectedMin={minPrice ? Number(minPrice) : undefined}
            selectedMax={maxPrice ? Number(maxPrice) : undefined}
          />
        ) : (
          <div className="h-24 animate-pulse rounded-xl bg-sand/40" />
        )}
      </section>

      {hasFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="justify-self-start text-sm font-medium text-espresso underline underline-offset-4 hover:text-fluorescent-fire"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
};
