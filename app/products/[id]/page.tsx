import { Navbar } from "@/app/_components/Navbar";
import { ColorPicker } from "@/app/ColorPicker";
import api from "@/lib/api";
import Image from "next/image";
import { notFound } from "next/navigation";

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let product: Product | null = null;
  try {
    const res = await api.get<ProductResponse>(`/v1/product/${id}`);
    product = res.data.data;
  } catch {
    notFound();
  }

  if (!product) notFound();

  const imageUrl =
    product.variants[0]?.image_url ?? "/crochet-hat-on-woman.png";

  return (
    <>
      <header>
        <Navbar />
      </header>
      <div className="pt-32 flex gap-20 px-12">
        <div>
          <Image src={imageUrl} width={300} height={300} alt={product.name} />
        </div>
        <div>
          <div>
            <h2 className="text-darkout pb-3 text-[2rem]">{product.name}</h2>
            <p className="font-sans text-2xl text-fluorescent-fire">{`₦${product.base_price.toLocaleString()}`}</p>
          </div>
          <div className="pt-12 font-garamond text-espresso">
            {product.description}
          </div>
          <ColorPicker
            colors={[product.variants[0].color]}
            selectedColor="beige"
          />
        </div>
      </div>
    </>
  );
};

export default Page;
