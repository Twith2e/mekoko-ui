import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageOpen, X } from "lucide-react";
import api from "@/lib/api";
import { Titlecase } from "@/lib/utils";
import { ProductCard } from "./ProductCard";
import { Product, ProductsResponse } from "./_lib/types";
import { formatNaira } from "./_lib/format";

export const PAGE_SIZE = 12;
/** The API has no text search, so a search reads this many products and filters them here. */
const SEARCH_POOL = 100;

export type CatalogueQuery = {
  q?: string;
  colors: string[];
  minPrice?: string;
  maxPrice?: string;
  order: string;
  page: number;
};

const fetchProducts = async (
  query: CatalogueQuery,
  page: number,
  limit: number,
): Promise<ProductsResponse | null> => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  query.colors.forEach((c) => params.append("color", c));
  if (query.minPrice) params.set("min_price", query.minPrice);
  if (query.maxPrice) params.set("max_price", query.maxPrice);
  if (query.order && query.order !== "newest_first") params.set("order", query.order);
  try {
    const res = await api.get<ProductsResponse>(`/v1/product?${params.toString()}`);
    return res.data;
  } catch (error) {
    console.error("fetchProducts failed:", error);
    return null;
  }
};

function matches(product: Product, q: string) {
  const needle = q.toLowerCase();
  return (
    product.name.toLowerCase().includes(needle) ||
    product.description?.toLowerCase().includes(needle) ||
    product.variants.some((v) => v.color.toLowerCase().includes(needle))
  );
}

/** Builds a catalogue URL from the current query with some params changed or removed. */
function hrefWith(query: CatalogueQuery, change: Partial<Record<string, string | string[] | null>>) {
  const params = new URLSearchParams();
  const current: Record<string, string | string[] | undefined> = {
    q: query.q,
    color: query.colors,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    order: query.order !== "newest_first" ? query.order : undefined,
    page: query.page > 1 ? String(query.page) : undefined,
  };
  const merged = { ...current, ...change };
  Object.entries(merged).forEach(([key, value]) => {
    if (value == null) return;
    (Array.isArray(value) ? value : [value]).forEach((v) => v && params.append(key, v));
  });
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

export const ProductGrid = async ({ query }: { query: CatalogueQuery }) => {
  let products: Product[] = [];
  let total = 0;

  if (query.q) {
    const res = await fetchProducts(query, 1, SEARCH_POOL);
    const found = (res?.data ?? []).filter((p) => matches(p, query.q!));
    total = found.length;
    products = found.slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE);
  } else {
    const res = await fetchProducts(query, query.page, PAGE_SIZE);
    products = res?.data ?? [];
    total = res?.total ?? products.length;
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Removable chips for everything that narrows the results (page resets when one is removed)
  const chips: Array<{ label: string; href: string }> = [
    ...(query.q ? [{ label: `“${query.q}”`, href: hrefWith(query, { q: null, page: null }) }] : []),
    ...query.colors.map((c) => ({
      label: Titlecase(c),
      href: hrefWith(query, { color: query.colors.filter((x) => x !== c), page: null }),
    })),
    ...(query.minPrice || query.maxPrice
      ? [
          {
            label: `${query.minPrice ? formatNaira(Number(query.minPrice)) : "₦0"} – ${
              query.maxPrice ? formatNaira(Number(query.maxPrice)) : "any"
            }`,
            href: hrefWith(query, { minPrice: null, maxPrice: null, page: null }),
          },
        ]
      : []),
  ];

  return (
    <div className="font-sans">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <p className="mr-2 text-sm text-espresso" aria-live="polite">
          {total === 0
            ? "No pieces"
            : `${total} piece${total === 1 ? "" : "s"}`}
          {query.q && " found"}
        </p>
        {chips.map((chip) => (
          <Link
            key={chip.label}
            href={chip.href}
            scroll={false}
            aria-label={`Remove filter ${chip.label}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sand bg-white pr-2 pl-3 text-sm text-darkout transition-colors hover:border-primary"
          >
            {chip.label}
            <X className="size-3.5 text-espresso" />
          </Link>
        ))}
        {chips.length > 1 && (
          <Link
            href={hrefWith(query, { q: null, color: null, minPrice: null, maxPrice: null, page: null })}
            scroll={false}
            className="text-sm font-medium text-espresso underline underline-offset-4 hover:text-fluorescent-fire"
          >
            Clear all
          </Link>
        )}
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-ring/50 bg-white/50 px-6 py-20 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-strawberry-dust text-fluorescent-fire">
            <PackageOpen className="size-6" strokeWidth={1.5} />
          </span>
          <h3 className="mt-5 font-garamond text-3xl font-medium text-darkout">
            Nothing on this shelf
          </h3>
          <p className="mt-2 max-w-sm text-sm text-espresso">
            {chips.length
              ? "No pieces match these filters yet. Try another colour or a wider price range."
              : "New pieces are on the hook — check back soon."}
          </p>
          {chips.length > 0 && (
            <Link
              href="/"
              scroll={false}
              className="mt-6 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              See all pieces
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 3} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-14 flex items-center justify-center gap-1">
          <PageLink
            href={hrefWith(query, { page: query.page > 2 ? String(query.page - 1) : null })}
            disabled={query.page <= 1}
            label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </PageLink>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <PageLink
              key={n}
              href={hrefWith(query, { page: n > 1 ? String(n) : null })}
              current={n === query.page}
              label={`Page ${n}`}
            >
              {n}
            </PageLink>
          ))}
          <PageLink
            href={hrefWith(query, { page: String(query.page + 1) })}
            disabled={query.page >= pages}
            label="Next page"
          >
            <ChevronRight className="size-4" />
          </PageLink>
        </nav>
      )}
    </div>
  );
};

function PageLink({
  href,
  children,
  label,
  current,
  disabled,
}: {
  href: string;
  children: React.ReactNode;
  label: string;
  current?: boolean;
  disabled?: boolean;
}) {
  const base =
    "flex size-10 items-center justify-center rounded-full text-sm font-medium tabular-nums transition-colors";
  if (disabled) {
    return (
      <span aria-disabled="true" className={`${base} text-espresso/30`}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={current ? "page" : undefined}
      className={`${base} ${
        current ? "bg-darkout text-white" : "text-espresso hover:bg-strawberry-dust"
      }`}
    >
      {children}
    </Link>
  );
}
