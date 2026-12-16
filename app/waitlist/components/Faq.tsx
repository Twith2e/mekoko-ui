"use client";

import { FAQData } from "@/app/_lib/data";
import Image from "next/image";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const PRIMARY_COL_HEIGHT = "500px";
// Two stacked rows filling the primary column, minus half the 16px gap
const SECONDARY_COL_HEIGHT = `calc(${PRIMARY_COL_HEIGHT} / 2 - 8px)`;

const photo = (src: string) => (
  <div className="relative" style={{ height: SECONDARY_COL_HEIGHT }}>
    <Image src={src} fill alt="yarns" className="object-cover rounded-4xl" />
  </div>
);

export const FAQ = () => {
  return (
    <div className="pt-20 lg:px-20 bg-white py-12">
      <div className="lg:max-w-[55%] mx-auto">
        <div className="text-center px-3 lg:px-0">
          <h2 className="font-garamond font-medium text-5xl text-darkout">
            Common Kuestions
          </h2>
          <p className="font-sans text-espresso mt-3">
            Everything you need to know about our handmade process, materials
            and caring for your pieces.
          </p>
        </div>
        <div className="mx-auto mt-20 max-w-[960px] px-4">
          <Accordion className="gap-3">
            {FAQData.map((faq) => (
              <AccordionItem
                key={faq.id}
                value={faq.value}
                className="rounded-lg border-0 bg-strawberry-dust px-5"
              >
                <AccordionTrigger className="py-4 font-garamond text-xl font-bold text-darkout hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="font-sans text-espresso">
                  <hr className="border-blush mb-3" />
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
      <div className="mx-auto mt-40 grid max-w-[960px] grid-cols-1 gap-4 px-4 sm:grid-cols-2">
        <div
          className="relative hidden lg:block"
          style={{ height: PRIMARY_COL_HEIGHT }}
        >
          <Image
            src="/yarns.png"
            fill
            alt="yarns"
            className="object-cover rounded-4xl"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">{photo("/hand-crochet.png")}</div>
          {photo("/crochet-hat-on-woman.png")}
          {photo("/hung-crochet-bag.png")}
        </div>
      </div>
    </div>
  );
};
