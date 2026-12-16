import { Navbar } from "@/app/_components/Navbar";

export default function Loading() {
  return (
    <>
      <Navbar />
      <div
        className="mx-auto max-w-7xl animate-pulse px-4 pt-24 pb-16 sm:px-6 lg:px-12 lg:pt-28"
        aria-busy="true"
        aria-label="Loading product"
      >
        <div className="mb-6 h-4 w-40 rounded-full bg-parchment" />

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="aspect-[4/5] rounded-3xl bg-sand/50" />
            <div className="mt-3 flex gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="size-20 rounded-xl bg-parchment" />
              ))}
            </div>
          </div>

          <div className="lg:max-w-lg lg:pt-4">
            <div className="h-3 w-32 rounded-full bg-parchment" />
            <div className="mt-4 h-10 w-3/4 rounded-full bg-sand/50" />
            <div className="mt-5 h-7 w-32 rounded-full bg-parchment" />
            <div className="mt-8 space-y-2.5">
              <div className="h-4 w-full rounded-full bg-parchment" />
              <div className="h-4 w-5/6 rounded-full bg-parchment" />
              <div className="h-4 w-3/4 rounded-full bg-parchment" />
            </div>
            <div className="mt-10 flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="size-10 rounded-full bg-sand/50" />
              ))}
            </div>
            <div className="mt-8 flex gap-3">
              <div className="h-12 w-36 rounded-full bg-parchment" />
              <div className="h-12 flex-1 rounded-full bg-sand/50" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
