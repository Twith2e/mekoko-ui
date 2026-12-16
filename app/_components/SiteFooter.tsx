"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin } from "lucide-react";
import { InstagramIcon } from "@/components/instagram-icon";

const COLUMNS: Array<{
  title: string;
  links: Array<{ label: string; href?: string }>;
}> = [
  {
    title: "Shop",
    links: [
      { label: "All pieces", href: "/" },
      { label: "My orders", href: "/orders" },
      { label: "Join the waitlist", href: "/waitlist" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our story", href: "/waitlist#about" },
      { label: "FAQ", href: "/waitlist#faq" },
      { label: "Contact", href: "/waitlist#contact" },
    ],
  },
  {
    // No href yet: shown as "Soon" instead of a dead link
    title: "Policies",
    links: [
      { label: "Shipping" },
      { label: "Returns" },
      { label: "Privacy" },
    ],
  },
];

/** Shown on every page except sign-in / sign-up. */
export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/auth") || pathname.startsWith("/password")) return null;

  return (
    <footer className="bg-peaceful-peach font-sans">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-8 sm:px-6 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div className="max-w-sm">
            <Image
              src="/logo.png"
              alt="Mekoko"
              width={105}
              height={42}
              className="h-11 w-auto"
            />
            <p className="mt-4 text-sm leading-relaxed text-espresso">
              Stitching beauty into everyday life through artisanal
              craftsmanship and sustainable design.
            </p>
            <ul className="mt-6 grid gap-2.5 text-sm text-espresso">
              <li>
                <a
                  href="https://instagram.com/mekoko.ng"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-fluorescent-fire"
                >
                  <InstagramIcon size={16} /> @mekoko.ng
                </a>
              </li>
              <li>
                <a
                  href="mailto:hellomekoko@gmail.com"
                  className="inline-flex items-center gap-2 hover:text-fluorescent-fire"
                >
                  <Mail className="size-4" /> hellomekoko@gmail.com
                </a>
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPin className="size-4" /> Ibadan, NG
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="mb-4 text-xs font-semibold tracking-[0.14em] text-sienna uppercase">
                  {column.title}
                </p>
                <ul className="grid gap-3 text-sm">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href ? (
                        <Link
                          href={link.href}
                          className="text-darkout transition-colors hover:text-fluorescent-fire"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-espresso/70">
                          {link.label}
                          <span className="rounded-full bg-white/70 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-espresso uppercase">
                            Soon
                          </span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-2 border-t border-sand pt-6 text-xs text-espresso sm:flex-row">
          <p>© {new Date().getFullYear()} Mekoko Handmade. Crafted with love.</p>
          <p>Every piece crocheted by hand.</p>
        </div>
      </div>
    </footer>
  );
}
