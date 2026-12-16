import Image from "next/image";
import Link from "next/link";

/**
 * Two-panel frame for sign-in, sign-up and password pages: a warm brand panel
 * beside the form on large screens, the form alone on small ones.
 */
export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-sugar-milk font-sans lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <BrandPanel />

      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Link href="/" aria-label="Mekoko home" className="w-fit lg:hidden">
          <Image src="/logo.png" alt="Mekoko" width={105} height={42} priority className="h-9 w-auto" />
        </Link>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {eyebrow && (
            <p className="text-xs font-semibold tracking-[0.18em] text-fluorescent-fire uppercase">{eyebrow}</p>
          )}
          <h1 className="mt-3 font-garamond text-4xl leading-tight font-medium text-darkout sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-3 text-espresso">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-peach lg:flex lg:flex-col lg:justify-between lg:p-12">
      <svg aria-hidden viewBox="0 0 200 200" fill="none" className="absolute -right-40 -bottom-40 size-[620px] text-terracotta/15">
        {Array.from({ length: 9 }).map((_, i) => (
          <circle
            key={i}
            cx="100"
            cy="100"
            r={14 + i * 10}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
        ))}
      </svg>

      <Link href="/" aria-label="Mekoko home" className="relative w-fit">
        <Image src="/logo.png" alt="Mekoko" width={120} height={48} priority className="h-10 w-auto" />
      </Link>

      <div className="relative mx-auto w-full max-w-sm">
        <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-3xl border-4 border-white/70 shadow-xl">
          <Image src="/hung-crochet-bag.png" alt="" fill sizes="400px" className="object-cover" priority />
        </div>
      </div>

      <div className="relative">
        <p className="max-w-sm font-garamond text-3xl leading-snug text-darkout">
          Heirloom pieces, crocheted stitch by stitch.
        </p>
        <p className="mt-2 text-sm text-espresso">Handmade in Ibadan</p>
      </div>
    </aside>
  );
}
