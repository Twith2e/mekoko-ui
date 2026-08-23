"use client";

import Image from "next/image";
import Link from "next/link";

export const ProductCard = ({
  image_url,
  price,
  name,
  discount_percentage,
  slug,
  best_seller,
}: {
  image_url: string;
  price: string;
  name: string;
  discount_percentage: string;
  slug: string;
  best_seller: boolean;
}) => {
  return (
    <Link
      className="group relative bg-white p-3 sm:p-6 rounded-3xl w-full h-fit text-center border border-[#EEE] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.03]"
      href={`products/${slug}`}
    >
      {best_seller && (
        <div className="absolute top-5 left-5 sm:top-10 sm:left-10 z-50 bg-cottagecore-sunset rounded-2xl py-0.5 px-2 sm:px-3 font-medium font-sans text-xs sm:text-sm text-espresso">
          Best Seller
        </div>
      )}
      <div className="relative w-full rounded-3xl h-44 sm:h-68 overflow-hidden">
        <Image
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.03]"
          fill
          sizes="(max-width: 1024px) 50vw, 25vw"
          alt={name}
          src={image_url}
        />
      </div>
      <p className="font-garamond font-medium text-darkout text-lg sm:text-2xl pt-3 sm:pt-6">
        {name}
      </p>
      <p className="font-sans font-medium pt-1 text-sm sm:text-base text-fluorescent-fire">{`₦${price}`}</p>
    </Link>
  );
};
