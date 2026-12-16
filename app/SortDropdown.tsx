"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCatalogueParams } from "./_lib/hooks/useCatalogueParams";

const SORT_OPTIONS = [
  { value: "newest_first", label: "Newest" },
  { value: "oldest_first", label: "Oldest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export const SortDropdown = ({ order }: { order: string }) => {
  const { update } = useCatalogueParams();

  const handleChange = (value: string | null) =>
    update((params) => {
      if (value && value !== "newest_first") params.set("order", value);
      else params.delete("order");
    });

  return (
    <Select items={SORT_OPTIONS} value={order} onValueChange={handleChange}>
      <SelectTrigger
        aria-label="Sort pieces"
        className="h-10 w-[180px] rounded-full border-sand bg-white px-4 font-sans text-sm text-darkout"
      >
        <span className="text-espresso/70">Sort:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="font-sans">
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
