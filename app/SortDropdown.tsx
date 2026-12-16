"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORT_OPTIONS = [
  { value: "newest_first", label: "Newest" },
  { value: "oldest_first", label: "Oldest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export const SortDropdown = ({ order }: { order: string }) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "newest_first") {
      params.set("order", value);
    } else {
      params.delete("order");
    }
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <Select items={SORT_OPTIONS} value={order} onValueChange={handleChange}>
      <SelectTrigger
        aria-label="Sort products"
        className="h-9 w-[150px] bg-white font-sans sm:w-[190px]"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
