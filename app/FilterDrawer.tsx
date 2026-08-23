"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { FilterSidebar } from "./FilterSidebar";

export const FilterDrawer = ({
  selectedColor,
  priceRange,
}: {
  selectedColor: Array<string>;
  priceRange: [number, number];
}) => {
  const [open, setOpen] = useState(false);

  // Lock background scroll and allow Escape to close while the drawer is open.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open filters"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 text-sm font-medium text-espresso transition-colors hover:border-terracotta"
      >
        <SlidersHorizontal size={16} />
        Filters
      </button>

      {/* Overlay */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-darkout/40 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Off-canvas sidebar */}
      <aside
        aria-label="Filters"
        className={`fixed left-0 top-0 z-[70] h-full w-80 max-w-[85%] overflow-y-auto bg-sugar-milk p-6 shadow-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-garamond text-2xl font-medium text-fluorescent-fire">
            Filters
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close filters"
            className="text-espresso transition-colors hover:text-fluorescent-fire"
          >
            <X size={22} />
          </button>
        </div>

        <Suspense>
          <FilterSidebar
            selectedColor={selectedColor}
            priceRange={priceRange}
          />
        </Suspense>
      </aside>
    </div>
  );
};
