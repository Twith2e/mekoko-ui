export const ProductCardSkeleton = () => {
  return (
    <div className="bg-white p-3 sm:p-6 rounded-3xl w-full h-fit border border-[#EEE] shadow-2xl animate-pulse">
      <div className="w-full rounded-3xl h-44 sm:h-68 bg-sand/50" />
      <div className="mx-auto mt-4 sm:mt-6 h-4 sm:h-5 w-3/4 rounded-full bg-sand/50" />
      <div className="mx-auto mt-2 h-3 sm:h-4 w-1/3 rounded-full bg-parchment" />
    </div>
  );
};
