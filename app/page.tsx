import { Suspense } from "react";
import { Navbar } from "./_components/Navbar";
import { Input } from "./ui/Input";
import { FilterSidebar } from "./FilterSidebar";
import { FilterDrawer } from "./FilterDrawer";
import { SortDropdown } from "./SortDropdown";
import { ProductGrid } from "./ProductGrid";
import { ProductGridSkeleton } from "./_components/ProductGridSkeleton";

const MIN_PRICE = 0;
const MAX_PRICE = 2500000;

const Page = async ({
  searchParams,
}: {
  searchParams: Promise<{
    color?: string | string[];
    minPrice?: string;
    maxPrice?: string;
    order?: string;
  }>;
}) => {
  const {
    color,
    minPrice,
    maxPrice,
    order = "newest_first",
  } = await searchParams;
  const colors = Array.isArray(color) ? color : color ? [color] : [];
  const priceRange: [number, number] = [
    minPrice ? Number(minPrice) : MIN_PRICE,
    maxPrice ? Number(maxPrice) : MAX_PRICE,
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-28 lg:pt-32 bg-orange-albedo">
        <div className="text-center lg:w-[45%] mx-auto px-4">
          <h2 className="font-garamond font-medium text-3xl sm:text-4xl lg:text-5xl text-darkout">
            The Crochet Collection
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-espresso my-6">
            Heirloom pieces, hand-crafted with unhurried care and the softest
            yarns
          </p>
          <Input />
        </div>
        <div className="px-4 sm:px-6 mt-12 lg:mt-20 pb-12 flex flex-col lg:flex-row gap-8 lg:gap-20">
          <div className="hidden lg:block lg:w-[25%]">
            <Suspense>
              <FilterSidebar selectedColor={colors} priceRange={priceRange} />
            </Suspense>
          </div>
          <div className="w-full lg:flex-1">
            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 mb-6">
              <FilterDrawer selectedColor={colors} priceRange={priceRange} />
              <Suspense>
                <SortDropdown order={order} />
              </Suspense>
            </div>
            <Suspense
              key={`${colors.join(",")}|${minPrice ?? ""}|${maxPrice ?? ""}|${order}`}
              fallback={<ProductGridSkeleton />}
            >
              <ProductGrid
                colors={colors}
                minPrice={minPrice}
                maxPrice={maxPrice}
                order={order}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
