import Image from "next/image";
import Link from "next/link";
import { Product } from "./_lib/types";
import { discountedPrice, formatNaira, swatchFor } from "./_lib/format";

const LOW_STOCK = 3;

/** One product in the catalogue grid. Hovering shows a second variant's photo when there is one. */
export const ProductCard = ({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) => {
  const images = [
    ...new Set(product.variants.map((v) => v.image_url).filter(Boolean)),
  ];
  const colors = [...new Set(product.variants.map((v) => v.color))];
  const stock = product.variants.reduce((sum, v) => sum + v.stock_quantity, 0);
  const soldOut = stock === 0;
  const lowStock = !soldOut && stock <= LOW_STOCK;
  const price = discountedPrice(product.base_price, product.discount_percentage);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-2xl font-sans outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-parchment">
        {images[0] ? (
          <Image
            src={images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 1024px) 50vw, 25vw"
            className={`object-cover transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.04] ${
              images[1] ? "group-hover:opacity-0" : ""
            } ${soldOut ? "opacity-70 grayscale-[35%]" : ""}`}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-espresso/60">
            Photo coming soon
          </div>
        )}
        {images[1] && (
          <Image
            src={images[1]}
            alt=""
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="scale-[1.04] object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
          />
        )}

        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {product.discount_percentage > 0 && !soldOut && (
            <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
              −{product.discount_percentage}%
            </span>
          )}
          {soldOut && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-espresso backdrop-blur">
              Sold out
            </span>
          )}
          {lowStock && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-fluorescent-fire backdrop-blur">
              Only {stock} left
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3 px-0.5">
        <h3 className="font-garamond text-xl leading-snug font-medium text-darkout transition-colors group-hover:text-fluorescent-fire sm:text-[1.35rem]">
          {product.name}
        </h3>
        <p className="shrink-0 pt-1 text-right leading-tight">
          <span className="block font-semibold text-darkout tabular-nums">
            {formatNaira(price)}
          </span>
          {price !== product.base_price && (
            <s className="text-xs text-espresso/70 tabular-nums">
              {formatNaira(product.base_price)}
            </s>
          )}
        </p>
      </div>

      {colors.length > 0 && (
        <div className="mt-2 flex items-center gap-1.5 px-0.5">
          {colors.slice(0, 5).map((color) => (
            <span
              key={color}
              title={color}
              className="size-3.5 rounded-full ring-1 ring-black/10"
              style={{ backgroundColor: swatchFor(color) }}
            />
          ))}
          <span className="ml-1 text-xs text-espresso">
            {colors.length > 5
              ? `+${colors.length - 5}`
              : colors.length > 1
                ? `${colors.length} colours`
                : colors[0]}
          </span>
        </div>
      )}
    </Link>
  );
};
