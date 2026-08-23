import { Navbar } from "@/app/_components/Navbar";
import { Product, ProductDetailsResponse } from "@/app/_lib/types";
import { ProductDetail } from "./ProductDetail";
import api from "@/lib/api";
import { notFound } from "next/navigation";

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;

  let product: Product | null = null;
  try {
    const res = await api.get<ProductDetailsResponse>(
      `/v1/product/slug/${slug}`,
    );
    product = res.data.data;
  } catch {
    notFound();
  }

  if (!product) notFound();

  return (
    <>
      <header>
        <Navbar />
      </header>
      <ProductDetail product={product} />
    </>
  );
};

export default Page;
