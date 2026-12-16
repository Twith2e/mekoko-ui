export const ProductCardSkeleton = () => {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="aspect-[4/5] w-full rounded-2xl bg-sand/50" />
      <div className="mt-4 flex justify-between gap-3">
        <div className="h-5 w-3/5 rounded-full bg-sand/50" />
        <div className="h-5 w-16 rounded-full bg-parchment" />
      </div>
      <div className="mt-3 flex gap-1.5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="size-3.5 rounded-full bg-sand/50" />
        ))}
      </div>
    </div>
  );
};
