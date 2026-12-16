"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { useRequireAuth } from "../_lib/hooks/useRequireAuth";

const TABS = [
  { href: "/orders", label: "Orders" },
  { href: "/profile", label: "Profile" },
];

/** Frame for the signed-in pages: greeting, Orders/Profile tabs, and the auth guard. */
export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, ready } = useRequireAuth();
  const firstName = profile?.name?.split(" ")[0];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-orange-albedo px-4 pt-24 pb-20 font-sans sm:px-6 lg:px-12 lg:pt-28">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-fluorescent-fire uppercase">My account</p>
          <h1 className="mt-2 min-h-[1.2em] font-garamond text-4xl font-medium text-darkout sm:text-5xl">
            {firstName ? `Hello, ${firstName}` : " "}
          </h1>

          <nav aria-label="Account" className="mt-6 flex gap-1 border-b border-sand">
            {TABS.map((tab) => {
              const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                    active
                      ? "border-primary text-darkout"
                      : "border-transparent text-espresso hover:text-darkout"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-8">{ready ? children : <AccountSkeleton />}</div>
        </div>
      </main>
    </>
  );
}

export function AccountSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4" aria-busy="true">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-32 rounded-3xl bg-white/70" />
      ))}
    </div>
  );
}
