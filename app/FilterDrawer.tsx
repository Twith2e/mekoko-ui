"use client";

import { SlidersHorizontal } from "lucide-react";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FilterSidebar } from "./FilterSidebar";

/** Mobile/tablet: the same filters in a slide-out panel. */
export const FilterDrawer = () => {
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();
  const active =
    searchParams.getAll("color").length +
    (searchParams.get("minPrice") || searchParams.get("maxPrice") ? 1 : 0);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 items-center gap-2 rounded-full border border-sand bg-white px-4 font-sans text-sm font-medium text-darkout transition-colors hover:border-primary"
      >
        <SlidersHorizontal className="size-4" />
        Filters
        {active > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
            {active}
          </span>
        )}
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="gap-0 overflow-y-auto bg-sugar-milk p-0 data-[side=left]:w-[88%] data-[side=left]:sm:max-w-sm"
        >
          <SheetHeader className="border-b border-sand px-6 py-5">
            <SheetTitle className="font-garamond text-3xl font-medium text-darkout">
              Filters
            </SheetTitle>
          </SheetHeader>
          <div className="px-6 py-6">
            <Suspense>
              <FilterSidebar />
            </Suspense>
          </div>
          <div className="sticky bottom-0 mt-auto border-t border-sand bg-sugar-milk px-6 py-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-11 w-full items-center justify-center rounded-full bg-primary font-sans text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Show pieces
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};
