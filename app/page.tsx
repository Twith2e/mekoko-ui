import { Suspense } from "react";
import { Navbar } from "./_components/Navbar";
import { SearchBox } from "./_components/SearchBox";
import { FilterSidebar } from "./FilterSidebar";
import { FilterDrawer } from "./FilterDrawer";
import { SortDropdown } from "./SortDropdown";
import { ProductGrid, type CatalogueQuery } from "./ProductGrid";
import { ProductGridSkeleton } from "./_components/ProductGridSkeleton";

type SearchParams = Promise<{
  q?: string;
  color?: string | string[];
  minPrice?: string;
  maxPrice?: string;
  order?: string;
  page?: string;
}>;

const Page = async ({ searchParams }: { searchParams: SearchParams }) => {
  const { q, color, minPrice, maxPrice, order = "newest_first", page } =
    await searchParams;

  const query: CatalogueQuery = {
    q: q?.trim() || undefined,
    colors: Array.isArray(color) ? color : color ? [color] : [],
    minPrice,
    maxPrice,
    order,
    page: Math.max(1, Number(page) || 1),
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Collection header */}
      <header className="relative overflow-hidden bg-orange-albedo pt-32 pb-14 lg:pt-40 lg:pb-20">
        <YarnRings className="absolute -top-24 -left-40 size-[520px] text-terracotta/10" />
        <YarnRings className="absolute -right-32 -bottom-48 size-[560px] text-sage/15" />
        <div className="relative mx-auto max-w-2xl px-4 text-center">
          <p className="font-sans text-xs font-semibold tracking-[0.18em] text-fluorescent-fire uppercase">
            Handmade in Ibadan
          </p>
          <h1 className="mt-4 font-garamond text-4xl font-medium text-darkout sm:text-5xl lg:text-6xl">
            The Crochet Collection
          </h1>
          <p className="mx-auto mt-5 max-w-lg font-sans text-base text-espresso sm:text-lg">
            Heirloom pieces, hand-crafted with unhurried care and the softest
            yarns.
          </p>
          <div className="mt-8">
            <Suspense>
              <SearchBox />
            </Suspense>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
        <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-14">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-24">
              <Suspense>
                <FilterSidebar />
              </Suspense>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-6 flex items-center justify-between gap-3 lg:justify-end">
              <Suspense>
                <FilterDrawer />
                <SortDropdown order={order} />
              </Suspense>
            </div>
            <Suspense
              key={JSON.stringify(query)}
              fallback={<ProductGridSkeleton />}
            >
              <ProductGrid query={query} />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
};

/** Decorative dashed rings — the "yarn rings" motif from DESIGN.md. */
function YarnRings({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" fill="none" className={className}>
      {Array.from({ length: 8 }).map((_, i) => (
        <circle
          key={i}
          cx="100"
          cy="100"
          r={16 + i * 11}
          stroke="currentColor"
          strokeWidth="2.4"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export default Page;
