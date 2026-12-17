"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ChevronRight, Loader2, Minus, Plus, ShoppingBag } from "lucide-react";
import { Product, Variant } from "@/app/_lib/types";
import { useCart } from "@/app/_lib/cart/CartContext";
import { discountedPrice, formatNaira } from "@/app/_lib/format";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ColorPicker, SizePicker } from "./VariantPickers";

const LOW_STOCK = 3;

export const ProductDetail = ({ product }: { product: Product }) => {
  const { addItem, items } = useCart();
  const variants = product.variants;

  const [selected, setSelected] = useState<Variant | undefined>(
    () => variants.find((v) => v.stock_quantity > 0) ?? variants[0],
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "warning" } | null>(null);
  const [pending, setPending] = useState(false);
  const timers = useRef<{ toast?: ReturnType<typeof setTimeout>; added?: ReturnType<typeof setTimeout> }>({});

  /** Every distinct photo, in variant order, each linked to the first variant that uses it. */
  const gallery = useMemo(() => {
    const seen = new Map<string, Variant>();
    variants.forEach((v) => v.image_url && !seen.has(v.image_url) && seen.set(v.image_url, v));
    return [...seen.entries()].map(([src, variant]) => ({ src, variant }));
  }, [variants]);

  const price = discountedPrice(product.base_price, product.discount_percentage);
  const onSale = price !== product.base_price;
  const stock = selected?.stock_quantity ?? 0;
  const inBag = items.find((i) => i.variant_id === selected?.id)?.quantity ?? 0;
  const canAdd = Math.max(0, stock - inBag);
  const imageSrc = selected?.image_url || gallery[0]?.src;

  const select = (variant: Variant) => {
    setSelected(variant);
    // Keep the chosen quantity within what the new variant has left.
    setQuantity((q) => Math.min(Math.max(1, q), Math.max(1, variant.stock_quantity)));
  };

  /** Picking a colour keeps the current size when that colour comes in it. */
  const selectColor = (color: string) => {
    const sameColor = variants.filter((v) => v.color === color);
    const next =
      sameColor.find((v) => v.size === selected?.size && v.stock_quantity > 0) ??
      sameColor.find((v) => v.stock_quantity > 0) ??
      sameColor[0];
    if (next) select(next);
  };

  const selectSize = (size: string) => {
    const next = variants.find((v) => v.color === selected?.color && v.size === size);
    if (next) select(next);
  };

  const showToast = (message: string, tone: "success" | "warning" = "success") => {
    setToast({ message, tone });
    clearTimeout(timers.current.toast);
    timers.current.toast = setTimeout(() => setToast(null), tone === "warning" ? 6000 : 3000);
  };

  const handleAddToCart = async () => {
    if (!selected || pending) return;
    if (inBag + quantity > stock) {
      showToast(
        canAdd > 0
          ? `Only ${canAdd} more available — you already have ${inBag} in your bag.`
          : `You already have all ${stock} in your bag.`,
        "warning",
      );
      return;
    }

    setPending(true);
    const { synced } = await addItem({
      variant_id: selected.id,
      name: product.name,
      color: selected.color,
      image_url: selected.image_url,
      // The discounted price is what the order is charged, so the bag shows that.
      unit_price_at_selection: price,
      quantity,
      stock_quantity: stock,
    });
    setPending(false);
    setAdded(true);
    if (synced) {
      showToast(`Added to your bag — ${quantity} × ${product.name}`);
    } else {
      showToast(
        "Added to your bag on this device, but we couldn't save it to your account. Open your bag to try again.",
        "warning",
      );
    }
    clearTimeout(timers.current.added);
    timers.current.added = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-16 font-sans sm:px-6 lg:px-12 lg:pt-28">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-espresso">
        <Link href="/" className="transition-colors hover:text-fluorescent-fire">
          Shop
        </Link>
        <ChevronRight size={14} className="text-espresso/50" />
        <span className="min-w-0 truncate text-darkout" aria-current="page">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Gallery */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-parchment">
            {imageSrc ? (
              <Image
                key={imageSrc}
                src={imageSrc}
                alt={selected ? `${product.name} in ${selected.color}` : product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="animate-fade-in object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-espresso/60">
                Photo coming soon
              </div>
            )}
            {onSale && (
              <span className="absolute top-4 left-4 rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
                −{product.discount_percentage}%
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <ul className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {gallery.map(({ src, variant }) => {
                const active = src === imageSrc;
                return (
                  <li key={src} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => select(variant)}
                      aria-label={`Show ${variant.color}`}
                      aria-pressed={active}
                      className={`relative block size-20 overflow-hidden rounded-xl bg-parchment ring-offset-2 ring-offset-background transition outline-none focus-visible:ring-4 focus-visible:ring-ring/40 ${
                        active ? "ring-2 ring-darkout" : "opacity-75 hover:opacity-100"
                      }`}
                    >
                      <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Details */}
        <div className="lg:max-w-lg lg:pt-4">
          <p className="text-xs font-semibold tracking-[0.18em] text-fluorescent-fire uppercase">
            Handmade in Ibadan
          </p>
          <h1 className="mt-3 font-garamond text-4xl leading-tight font-medium text-darkout sm:text-5xl">
            {product.name}
          </h1>

          <p className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-darkout tabular-nums">
              {formatNaira(price)}
            </span>
            {onSale && (
              <>
                <s className="text-base text-espresso/70 tabular-nums">
                  {formatNaira(product.base_price)}
                </s>
                <span className="text-sm font-semibold text-primary">
                  Save {formatNaira(product.base_price - price)}
                </span>
              </>
            )}
          </p>

          {product.description && (
            <p className="mt-6 font-garamond text-lg leading-relaxed whitespace-pre-line text-espresso">
              {product.description}
            </p>
          )}

          {selected ? (
            <>
              <div className="mt-8 space-y-6 border-t border-dashed border-sand pt-8">
                <ColorPicker variants={variants} selected={selected} onSelect={selectColor} />
                <SizePicker variants={variants} selected={selected} onSelect={selectSize} />
              </div>

              <StockNote stock={stock} />

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <div className="flex h-12 items-center justify-between gap-4 rounded-full border border-sand bg-white px-2 sm:w-36">
                  <StepButton
                    label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={16} />
                  </StepButton>
                  <span className="min-w-6 text-center font-semibold text-darkout tabular-nums" aria-live="polite">
                    {quantity}
                  </span>
                  <StepButton
                    label="Increase quantity"
                    disabled={quantity >= stock}
                    onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                  >
                    <Plus size={16} />
                  </StepButton>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={stock < 1 || pending}
                  aria-busy={pending}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-sand disabled:text-espresso disabled:active:scale-100"
                >
                  {stock < 1 ? (
                    "Sold out"
                  ) : pending ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Adding…
                    </>
                  ) : added ? (
                    <>
                      <Check size={18} /> Added to bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={18} /> Add to bag · {formatNaira(price * quantity)}
                    </>
                  )}
                </button>
              </div>
              {inBag > 0 && (
                <p className="mt-3 text-sm text-espresso">
                  You have {inBag} of this in your bag.
                </p>
              )}
            </>
          ) : (
            <p className="mt-8 rounded-2xl border-2 border-dashed border-sand p-6 text-center text-espresso">
              This piece isn&apos;t available right now.
            </p>
          )}

          <Accordion className="mt-10 border-t border-sand">
            <AccordionItem value="handmade" className="border-sand">
              <AccordionTrigger className="py-4 font-garamond text-lg text-darkout hover:no-underline">
                Made by hand
              </AccordionTrigger>
              <AccordionContent className="text-espresso">
                Every piece is crocheted stitch by stitch, so small differences in
                texture and shade make yours one of a kind.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="care" className="border-sand">
              <AccordionTrigger className="py-4 font-garamond text-lg text-darkout hover:no-underline">
                Care
              </AccordionTrigger>
              <AccordionContent className="text-espresso">
                Hand wash gently in cold water, press out the water without
                wringing, and dry flat in the shade to keep its shape.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {toast && (
        <div
          role={toast.tone === "warning" ? "alert" : "status"}
          className={`fixed bottom-6 left-1/2 z-[80] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 px-5 py-3 text-center text-sm shadow-lg animate-fade-in ${
            toast.tone === "warning"
              ? "rounded-2xl bg-tone-warning-bg text-tone-warning ring-1 ring-tone-warning/30"
              : "rounded-full bg-darkout text-white"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};

function StockNote({ stock }: { stock: number }) {
  if (stock < 1)
    return <p className="mt-6 text-sm font-medium text-espresso">Sold out in this colour and size.</p>;
  return (
    <p className="mt-6 flex items-center gap-2 text-sm font-medium">
      <span
        className={`size-2 rounded-full ${stock <= LOW_STOCK ? "bg-fluorescent-fire" : "bg-sage"}`}
        aria-hidden
      />
      <span className={stock <= LOW_STOCK ? "text-fluorescent-fire" : "text-espresso"}>
        {stock <= LOW_STOCK ? `Only ${stock} left` : "In stock"}
      </span>
    </p>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      disabled={disabled}
      className="flex size-8 items-center justify-center rounded-full text-espresso transition hover:bg-parchment hover:text-darkout disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
