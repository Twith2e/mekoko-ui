import { ProductCardSkeleton } from "./ProductCardSkeleton";

export const ProductGridSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div>
      <div className="mb-6 h-5 w-40 animate-pulse rounded-full bg-sand/50" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
};
