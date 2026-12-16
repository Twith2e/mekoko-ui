"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { useCatalogueParams } from "../_lib/hooks/useCatalogueParams";

/** Searches the catalogue by name, colour or description (?q=). */
export const SearchBox = () => {
  const { searchParams, update } = useCatalogueParams();
  const current = searchParams.get("q") ?? "";

  const submit = (value: string) =>
    update((params) => {
      const q = value.trim();
      if (q) params.set("q", q);
      else params.delete("q");
    });

  return (
    <form
      role="search"
      // Remount when the URL's query changes (e.g. cleared from a chip) so the box shows it
      key={current}
      onSubmit={(e) => {
        e.preventDefault();
        submit(new FormData(e.currentTarget).get("q")?.toString() ?? "");
      }}
      className="relative font-sans"
    >
      <Search
        className="pointer-events-none absolute top-1/2 left-5 size-[18px] -translate-y-1/2 text-espresso/60"
        strokeWidth={1.75}
      />
      <input
        name="q"
        type="search"
        defaultValue={current}
        placeholder="Search bags, colours, pieces…"
        aria-label="Search the collection"
        className="h-14 w-full rounded-full border border-sand bg-white pr-28 pl-12 text-base text-darkout shadow-[0_8px_30px_-12px_rgb(85_67_60/0.25)] outline-none placeholder:text-espresso/55 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {current && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => submit("")}
          className="absolute top-1/2 right-16 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-espresso/70 hover:bg-strawberry-dust hover:text-darkout"
        >
          <X className="size-4" />
        </button>
      )}
      <button
        type="submit"
        aria-label="Search"
        className="absolute top-1/2 right-2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <ArrowRight className="size-[18px]" />
      </button>
    </form>
  );
};
