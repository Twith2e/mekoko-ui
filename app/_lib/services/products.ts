import api from "@/lib/api";
import { ProductsResponse } from "../types";

// Distinct variant colors across the catalogue, used to build the color filter.
export const getAvailableColors = async (): Promise<string[]> => {
  const res = await api.get<ProductsResponse>("/v1/product?page=1&limit=100");
  const set = new Set<string>();
  res.data.data?.forEach((product) =>
    product.variants.forEach((variant) => {
      if (variant.color) set.add(variant.color);
    }),
  );
  return Array.from(set).sort();
};
