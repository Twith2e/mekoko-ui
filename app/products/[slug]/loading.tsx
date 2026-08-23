import { Navbar } from "@/app/_components/Navbar";

export default function Loading() {
  return (
    <>
      <header>
        <Navbar />
      </header>
      <div className="pt-20 lg:pt-24 pb-16 px-4 sm:px-6 lg:px-12 animate-pulse">
        {/* Breadcrumb */}
        <div className="mb-6 h-4 w-40 rounded-full bg-parchment" />

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* Image */}
          <div className="w-full lg:w-[30%] h-80 sm:h-96 lg:h-125 rounded-lg bg-sand/50" />

          {/* Details */}
          <div className="w-full lg:flex-1 lg:max-w-lg">
          <div className="h-8 w-2/3 rounded-full bg-sand/50" />
          <div className="mt-4 h-6 w-1/4 rounded-full bg-parchment" />

          <div className="mt-8 space-y-2">
            <div className="h-4 w-full rounded-full bg-parchment" />
            <div className="h-4 w-5/6 rounded-full bg-parchment" />
            <div className="h-4 w-3/4 rounded-full bg-parchment" />
          </div>

          {/* Color swatches */}
          <div className="mt-8 flex gap-3">
            <div className="h-8 w-8 rounded-full bg-sand/50" />
            <div className="h-8 w-8 rounded-full bg-sand/50" />
            <div className="h-8 w-8 rounded-full bg-sand/50" />
          </div>

          {/* Size */}
          <div className="mt-8 h-5 w-16 rounded-full bg-parchment" />
          <div className="mt-3 h-5 w-24 rounded-full bg-sand/50" />
          </div>
        </div>
      </div>
    </>
  );
}
