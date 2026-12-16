"use client";

import { ArrowRight, Search } from "lucide-react";

export const Input = () => {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-espresso/70"
        strokeWidth={1.5}
      />
      <input
        type="search"
        placeholder="Search our handmade wonders..."
        aria-label="Search our handmade wonders..."
        className="h-[42px] w-full rounded-full border border-sand bg-white pr-12 pl-11 font-sans text-base text-darkout outline-none placeholder:text-espresso/60 focus-visible:border-fluorescent-fire focus-visible:ring-3 focus-visible:ring-fluorescent-fire/20"
      />
      <button
        type="button"
        aria-label="Search"
        className="absolute top-1/2 right-[5px] flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-fluorescent-fire text-white transition-opacity hover:opacity-90"
      >
        <ArrowRight className="size-[18px]" strokeWidth={1.5} />
      </button>
    </div>
  );
};
