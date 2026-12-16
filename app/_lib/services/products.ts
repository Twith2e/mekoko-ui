import api from "@/lib/api";
import { ProductsResponse } from "../types";

export type CatalogueFacets = {
  /** Distinct variant colours across the catalogue, sorted. */
  colors: string[];
  /** Highest base price, rounded up to a tidy step, for the price slider's top end. */
  maxPrice: number;
};

/**
 * What the filters can offer, read from the catalogue itself so the colour list
 * and the price slider's range always match the products on sale.
 */
export const getCatalogueFacets = async (): Promise<CatalogueFacets> => {
  const res = await api.get<ProductsResponse>("/v1/product?page=1&limit=100");
  const colors = new Set<string>();
  let highest = 0;
  res.data.data?.forEach((product) => {
    highest = Math.max(highest, product.base_price);
    product.variants.forEach((variant) => {
      if (variant.color) colors.add(variant.color);
    });
  });
  const step = 5000;
  return {
    colors: Array.from(colors).sort(),
    maxPrice: Math.max(step, Math.ceil(highest / step) * step),
  };
};
