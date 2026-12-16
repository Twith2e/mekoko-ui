import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import api from "@/lib/api";
import { Navbar } from "@/app/_components/Navbar";
import { ProductCard } from "@/app/ProductCard";
import { Product, ProductDetailsResponse, ProductsResponse } from "@/app/_lib/types";
import { ProductDetail } from "./ProductDetail";

type Params = Promise<{ slug: string }>;

/** Cached per request, so the metadata and the page share one fetch. */
const getProduct = cache(async (slug: string): Promise<Product | null> => {
  try {
    const res = await api.get<ProductDetailsResponse>(`/v1/product/slug/${slug}`);
    return res.data.data ?? null;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Not found — Mekoko" };
  return {
    title: `${product.name} — Mekoko`,
    description: product.description?.slice(0, 160),
    openGraph: product.variants[0]?.image_url
      ? { images: [product.variants[0].image_url] }
      : undefined,
  };
}

const Page = async ({ params }: { params: Params }) => {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  return (
    <>
      <Navbar />
      <ProductDetail key={product.id} product={product} />
      <Suspense>
        <MoreToLove excludeId={product.id} />
      </Suspense>
    </>
  );
};

/** A row of other pieces from the newest products. Renders nothing if the fetch fails. */
async function MoreToLove({ excludeId }: { excludeId: string }) {
  let others: Product[] = [];
  try {
    const res = await api.get<ProductsResponse>("/v1/product?page=1&limit=5");
    others = res.data.data.filter((p) => p.id !== excludeId).slice(0, 4);
  } catch {
    return null;
  }
  if (others.length === 0) return null;

  return (
    <section className="border-t border-dashed border-sand bg-orange-albedo">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-12 lg:py-20">
        <p className="text-xs font-semibold tracking-[0.18em] text-fluorescent-fire uppercase">
          Keep browsing
        </p>
        <h2 className="mt-2 font-garamond text-3xl font-medium text-darkout sm:text-4xl">
          More to love
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {others.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Page;
