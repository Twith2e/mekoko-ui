"use client";

import { useQuery } from "@tanstack/react-query";
import { getCatalogueFacets } from "../services/products";

export const useCatalogueFacets = () =>
  useQuery({
    queryKey: ["products", "facets"],
    queryFn: getCatalogueFacets,
    staleTime: 5 * 60 * 1000,
  });
