import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import api from "@/lib/api";
import { InstagramIcon } from "@/components/instagram-icon";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Navbar } from "../_components/Navbar";
import EmailSignupForm from "../_components/EmailSignupForm";
import { ProductCard } from "../ProductCard";
import { AboutUsData, FAQData } from "../_lib/data";
import { DELIVERY_FLOW, deliveryStatus } from "../_lib/status";
import { ProductsResponse } from "../_lib/types";

export const metadata: Metadata = {
  title: "Mekoko — Handmade crochet bags from Ibadan",
  description:
    "Crochet bags made by hand, to order, in Ibadan. Discover the collection, our story and how each piece is made.",
};

/** Rebuilt in the background at most every 5 minutes, so featured pieces stay current. */
export const revalidate = 300;

const CONTACT = {
  email: "hellomekoko@gmail.com",
  instagram: "mekoko.ng",
  location: "Ibadan, Nigeria",
};

const eyebrow = "text-xs font-semibold tracking-[0.18em] uppercase";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="font-sans text-darkout">
        <Hero />
        <Suspense fallback={<FeaturedSkeleton />}>
          <Featured />
        </Suspense>
        <Story />
        <HowItsMade />
        <Faq />
        <Drops />
        <Contact />
      </main>
    </>
  );
}

/* ----------------------------------------------------------------------------
 * Hero
 * ------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-orange-albedo pt-28 pb-16 lg:pt-36 lg:pb-24">
      <YarnRings className="absolute -top-40 -right-40 size-[640px] text-terracotta/10" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-12">
        <div>
          <p className={`${eyebrow} text-fluorescent-fire`}>Handmade in Ibadan</p>
          <h1 className="mt-5 font-garamond text-5xl leading-[1.05] font-medium sm:text-6xl lg:text-7xl">
            Handmade warmth, <em className="text-fluorescent-fire">stitched for you</em>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-espresso">
            Crochet bags made slowly, by hand, and only when you order. Each stitch is a
            little patience you get to carry around.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-primary px-8 font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Shop the collection <ArrowRight size={18} />
            </Link>
            <Link
              href="#about"
              className="inline-flex h-13 items-center justify-center rounded-full border border-sand bg-white px-8 font-semibold transition hover:border-espresso/40"
            >
              Our story
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-espresso">
            {["Crocheted by hand", "Made to order", "T-shirt yarn"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-terracotta" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2.5rem] border-[6px] border-white shadow-[0_30px_60px_-30px_rgb(67_50_90/0.45)]">
            <Image src="/hero-image.png" alt="A handmade Mekoko crochet bag" fill priority sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 -left-2 hidden rotate-[-4deg] rounded-2xl bg-white px-5 py-4 shadow-lg sm:block lg:-left-10">
            <p className="font-garamond text-2xl leading-none">4–7 days</p>
            <p className="mt-1 text-xs text-espresso">to stitch your piece</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * Featured pieces (live from the catalogue)
 * ------------------------------------------------------------------------- */

async function Featured() {
  let products: ProductsResponse["data"] = [];
  try {
    const res = await api.get<ProductsResponse>("/v1/product?page=1&limit=4");
    products = res.data.data ?? [];
  } catch {
    return null;
  }
  if (products.length === 0) return null;

  return (
    <section className="bg-sugar-milk py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={`${eyebrow} text-fluorescent-fire`}>Fresh off the hook</p>
            <h2 className="mt-3 font-garamond text-4xl font-medium sm:text-5xl">The collection</h2>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
            See every piece <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl animate-pulse grid-cols-2 gap-6 px-4 py-20 sm:px-6 lg:grid-cols-4 lg:px-12">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="aspect-[4/5] rounded-2xl bg-parchment" />
      ))}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Story
 * ------------------------------------------------------------------------- */

function Story() {
  return (
    <section id="about" className="scroll-mt-20 bg-peach/60 py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-12">
        <div className="grid grid-cols-2 gap-4">
          <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-3xl">
            <Image src="/hand-crochet.png" alt="Hands crocheting with a hook" fill sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-3xl">
            <Image src="/yarns.png" alt="Balls of yarn" fill sizes="(max-width: 1024px) 45vw, 22vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-3xl">
            <Image src="/hung-crochet-bag.png" alt="A crochet bag hanging up" fill sizes="(max-width: 1024px) 45vw, 22vw" className="object-cover" />
          </div>
        </div>

        <div>
          <p className={`${eyebrow} text-fluorescent-fire`}>Our story</p>
          <h2 className="mt-3 font-garamond text-4xl font-medium sm:text-5xl">The Mekoko way</h2>
          <p className="mt-6 text-lg leading-relaxed text-espresso">
            In a world of fast fashion, we take the slow road. Every Mekoko piece is
            crocheted by hand in Ibadan, made for you once you order, and finished with
            the kind of care that only time allows. You&apos;re not just buying a bag.
            You&apos;re getting something made with attention to every stitch.
          </p>
          <ul className="mt-10 flex flex-col gap-4">
            {AboutUsData.map(({ id, icon: Icon, header, body }) => (
              <li key={id} className="flex gap-4 rounded-2xl bg-white/80 p-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-petal text-fluorescent-fire">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-garamond text-xl font-medium">{header}</p>
                  <p className="mt-1 text-sm text-espresso">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * How it's made: the same stages the order page tracks
 * ------------------------------------------------------------------------- */

function HowItsMade() {
  return (
    <section className="bg-sugar-milk py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="max-w-2xl">
          <p className={`${eyebrow} text-fluorescent-fire`}>From hook to your door</p>
          <h2 className="mt-3 font-garamond text-4xl font-medium sm:text-5xl">How your piece is made</h2>
          <p className="mt-4 text-lg text-espresso">
            Follow every step from your account. These are the same stages you&apos;ll see on
            your order.
          </p>
        </div>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERY_FLOW.map((step, i) => {
            const meta = deliveryStatus(step);
            const Icon = meta.icon;
            return (
              <li key={step} className="relative rounded-3xl border-2 border-dashed border-sand bg-white p-6">
                <span className="absolute top-5 right-6 font-garamond text-5xl leading-none text-sand" aria-hidden>
                  {i + 1}
                </span>
                <span className="flex size-12 items-center justify-center rounded-full bg-parchment text-primary">
                  <Icon className="size-5" />
                </span>
                <p className="mt-6 font-garamond text-2xl font-medium">{meta.label}</p>
                <p className="mt-1.5 text-sm text-espresso">{meta.description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * FAQ
 * ------------------------------------------------------------------------- */

function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 bg-white py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-12">
        <div>
          <p className={`${eyebrow} text-fluorescent-fire`}>Good to know</p>
          <h2 className="mt-3 font-garamond text-4xl font-medium sm:text-5xl">Common questions</h2>
          <p className="mt-4 text-lg text-espresso">
            Our handmade process, materials and caring for your pieces.
          </p>
          <p className="mt-6 text-espresso">
            Something else?{" "}
            <a href={`mailto:${CONTACT.email}`} className="font-semibold text-primary hover:underline">
              Email us
            </a>
          </p>
        </div>
        <Accordion className="gap-3">
          {FAQData.map((faq) => (
            <AccordionItem key={faq.id} value={faq.value} className="rounded-2xl border-0 bg-cream px-6 not-last:border-b-0">
              <AccordionTrigger className="py-5 font-garamond text-xl font-medium text-darkout hover:no-underline">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-[0.95rem] leading-relaxed text-espresso">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * New drops sign-up
 * ------------------------------------------------------------------------- */

function Drops() {
  return (
    <section id="drops" className="scroll-mt-20 px-4 py-6 sm:px-6 lg:px-12">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-plum px-6 py-16 text-white sm:px-12 lg:py-20">
        <YarnRings className="absolute -bottom-48 -left-32 size-[520px] text-white/10" />
        <div className="relative mx-auto max-w-xl text-center">
          <p className={`${eyebrow} text-peach`}>New drops</p>
          <h2 className="mt-3 font-garamond text-4xl font-medium sm:text-5xl">Be first to the next collection</h2>
          <p className="mt-4 text-white/75">
            New colours and styles arrive in small batches. Leave your email and we&apos;ll let
            you know when the next one is ready.
          </p>
          <div className="mx-auto mt-8 max-w-md text-left">
            <EmailSignupForm onDark />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * Contact
 * ------------------------------------------------------------------------- */

function Contact() {
  const items = [
    { icon: Mail, label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: InstagramIcon, label: "Instagram", value: `@${CONTACT.instagram}`, href: `https://instagram.com/${CONTACT.instagram}` },
    { icon: MapPin, label: "Based in", value: CONTACT.location },
  ];

  return (
    <section id="contact" className="scroll-mt-20 bg-sugar-milk py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="max-w-2xl">
          <p className={`${eyebrow} text-fluorescent-fire`}>Say hello</p>
          <h2 className="mt-3 font-garamond text-4xl font-medium sm:text-5xl">Get in touch</h2>
          <p className="mt-4 text-lg text-espresso">
            A question about a piece, an order, or just want to talk yarn? We&apos;d love to hear
            from you.
          </p>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {items.map(({ icon: Icon, label, value, href }) => {
            const body = (
              <>
                <span className="flex size-11 items-center justify-center rounded-full bg-petal text-fluorescent-fire">
                  <Icon className="size-5" />
                </span>
                <p className="mt-5 text-xs font-semibold tracking-[0.14em] text-espresso uppercase">{label}</p>
                <p className="mt-1 font-garamond text-xl break-words">{value}</p>
              </>
            );
            return (
              <li key={label}>
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="block h-full rounded-3xl border border-sand bg-white p-6 transition hover:border-espresso/30 hover:shadow-[0_6px_24px_-12px_rgb(43_33_29/0.25)]"
                  >
                    {body}
                  </a>
                ) : (
                  <div className="h-full rounded-3xl border border-sand bg-white p-6">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function YarnRings({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" fill="none" className={`pointer-events-none ${className ?? ""}`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <circle
          key={i}
          cx="100"
          cy="100"
          r={16 + i * 11}
          stroke="currentColor"
          strokeWidth="2.4"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
