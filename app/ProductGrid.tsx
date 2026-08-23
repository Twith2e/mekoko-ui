import { PackageOpen } from "lucide-react";
import api from "@/lib/api";
import { ProductCard } from "./ProductCard";
import { ProductsResponse } from "./_lib/types";

const ProductsEmptyState = () => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sand bg-white/50 px-6 py-20 text-center">
    <PackageOpen className="h-12 w-12 text-elkhound" strokeWidth={1.5} />
    <h3 className="mt-4 font-garamond text-2xl font-medium text-darkout">
      No pieces found
    </h3>
    <p className="mt-2 max-w-sm text-sm text-espresso">
      No crochet pieces match your current filters. Try adjusting the colour or
      price range.
    </p>
  </div>
);

const fetchProducts = async (
  color?: string | string[],
  minPrice?: string,
  maxPrice?: string,
  order?: string,
): Promise<ProductsResponse | null> => {
  const params = new URLSearchParams({ page: "1", limit: "10" });
  const colors = Array.isArray(color) ? color : color ? [color] : [];
  colors.forEach((c) => params.append("color", c));
  if (minPrice) params.set("min_price", minPrice);
  if (maxPrice) params.set("max_price", maxPrice);
  if (order && order !== "newest_first") params.set("order", order);
  const url = `/v1/product?${params.toString()}`;
  try {
    const res = await api.get<ProductsResponse>(url);
    return res.data;
  } catch (error) {
    console.error("fetchProducts failed:", error);
    return null;
  }
};

export const ProductGrid = async ({
  colors,
  minPrice,
  maxPrice,
  order,
}: {
  colors: string[];
  minPrice?: string;
  maxPrice?: string;
  order: string;
}) => {
  const response = await fetchProducts(colors, minPrice, maxPrice, order);
  const products = response?.data ?? [];

  if (products.length === 0) {
    return <ProductsEmptyState />;
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-12">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          name={product.name}
          image_url={product.variants[0].image_url}
          price={product.base_price.toLocaleString()}
          discount_percentage={product.discount_percentage.toString()}
          slug={product.slug}
          best_seller={index == 2 && true}
        />
      ))}
    </div>
  );
};
