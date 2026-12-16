"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/**
 * Read/write the catalogue's URL state (?q, ?color, ?minPrice, ?maxPrice, ?order, ?page).
 * Any change other than paging sends the shopper back to page 1.
 */
export function useCatalogueParams() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const update = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      mutate(params);
      params.delete("page");
      const query = params.toString();
      router.push(query ? `/?${query}` : "/", { scroll: false });
    },
    [router, searchParams],
  );

  return { searchParams, update };
}
