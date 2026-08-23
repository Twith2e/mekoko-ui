"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Minus, Plus } from "lucide-react";
import { ColorPicker } from "@/app/ColorPicker";
import { Product, Variant } from "@/app/_lib/types";
import { useCart } from "@/app/_lib/cart/CartContext";

export const ProductDetail = ({ product }: { product: Product }) => {
  const { addItem, items } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<Variant>(
    product.variants[0],
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stock = selectedVariant.stock_quantity;

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const handleVariantSelect = (variant: Variant) => {
    setSelectedVariant(variant);
    // Keep the selected quantity within the new variant's stock.
    setQuantity((q) => Math.min(Math.max(1, q), variant.stock_quantity));
  };

  const handleAddToCart = () => {
    const inCart =
      items.find((i) => i.variant_id === selectedVariant.id)?.quantity ?? 0;

    // Adding would push this variant past its available stock.
    if (inCart + quantity > stock) {
      showToast(
        `You can't add more of this item — only ${stock} available in stock.`,
      );
      return;
    }

    addItem({
      variant_id: selectedVariant.id,
      name: product.name,
      color: selectedVariant.color,
      image_url: selectedVariant.image_url,
      unit_price_at_selection: product.base_price,
      quantity,
      stock_quantity: stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="pt-20 lg:pt-24 pb-16 px-4 sm:px-6 lg:px-12">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-sm text-espresso"
      >
        <Link href="/" className="transition-colors hover:text-fluorescent-fire">
          Home
        </Link>
        <ChevronRight size={14} className="text-elkhound" />
        <span className="min-w-0 truncate text-darkout" aria-current="page">
          {product.name}
        </span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
        <div className="relative w-full lg:w-[30%] h-80 sm:h-96 lg:h-125 rounded-lg">
        <Image
          src={selectedVariant.image_url ?? "/crochet-hat-on-woman.png"}
          className="object-cover rounded-lg"
          fill
          sizes="(max-width: 1024px) 100vw, 30vw"
          alt={product.name}
        />
      </div>
      <div className="w-full lg:flex-1">
        <h2 className="text-darkout pb-3 text-2xl sm:text-[2rem]">
          {product.name}
        </h2>
        <p className="font-sans text-xl sm:text-2xl text-fluorescent-fire">
          {`₦${product.base_price.toLocaleString()}`}
        </p>
        <div className="mt-6 font-garamond text-espresso">
          {product.description}
        </div>
        <ColorPicker
          variants={product.variants}
          selectedVariant={selectedVariant}
          onSelect={handleVariantSelect}
        />
        <div>
          <h2 className="text-darkout my-3 font-garamond text-base">Size</h2>
          <span>{selectedVariant.size}</span>
        </div>
        <div>
          <h2 className="text-darkout my-3 font-garamond text-base">
            QUANTITY
          </h2>
          <div className="flex w-fit items-center gap-4 rounded-full border border-sand px-3 py-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="text-espresso hover:text-fluorescent-fire disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-espresso"
              disabled={quantity <= 1}
            >
              <Minus size={16} />
            </button>
            <span className="min-w-6 text-center text-darkout">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
              aria-label="Increase quantity"
              className="text-espresso hover:text-fluorescent-fire disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-espresso"
              disabled={quantity >= stock}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        <div className="mt-8 flex justify-center lg:justify-start">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={stock < 1}
            className="w-full max-w-xs rounded-full bg-fluorescent-fire px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-fluorescent-fire/85 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-fluorescent-fire disabled:active:scale-100"
          >
            {stock < 1 ? "Out of stock" : added ? "Added ✓" : "Add to cart"}
          </button>
        </div>
      </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-darkout px-5 py-3 text-center text-sm text-white shadow-lg animate-fade-in"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
