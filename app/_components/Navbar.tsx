"use client";

import {
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  User2,
  UserCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useProfile } from "../_lib/hooks/useAuth";
import { useCart } from "../_lib/cart/CartContext";
import { useServerCart } from "../_lib/hooks/useCart";
import { CartDrawer } from "./CartDrawer";

const NAV_LINKS = [
  { label: "Shop", href: "/" },
  { label: "Our story", href: "/waitlist#about" },
  { label: "FAQ", href: "/waitlist#faq" },
  { label: "Contact", href: "/waitlist#contact" },
];

const iconButton =
  "relative flex size-10 items-center justify-center rounded-full text-espresso transition-colors hover:bg-strawberry-dust hover:text-fluorescent-fire focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * Fixed 64px header. Pages offset their content with top padding (pt-28 / pt-32),
 * so keep the height at h-16.
 */
export const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: profile } = useProfile();
  const { count: localCount, pendingSync } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isAuthed = !!profile;

  // Same query key as CartDrawer's — shares the cache, no extra network call.
  const serverCart = useServerCart();
  const serverCount = (serverCart.data ?? []).reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const count = isAuthed ? serverCount : localCount;
  // Adds that reached the local bag but failed to save to the account.
  const hasUnsynced = isAuthed && pendingSync.length > 0;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-sand/80 bg-sugar-milk/90 backdrop-blur supports-[backdrop-filter]:bg-sugar-milk/75">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-12"
      >
        {/* Mobile menu */}
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className={cn(iconButton, "-ml-2 lg:hidden")}
        >
          <Menu className="size-5" />
        </button>

        <Link href="/" aria-label="Mekoko home" className="shrink-0">
          <Image
            src="/logo.png"
            alt="Mekoko"
            width={105}
            height={42}
            priority
            className="h-9 w-auto"
          />
        </Link>

        <ul className="mx-auto hidden items-center gap-10 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" && pathname === "/";
            return (
              <li key={link.label}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative font-garamond text-lg text-espresso transition-colors hover:text-fluorescent-fire",
                    "after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-fluorescent-fire after:transition-transform hover:after:scale-x-100",
                    active && "text-fluorescent-fire after:scale-x-100",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          {isAuthed ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Account menu"
                    className={iconButton}
                  />
                }
              >
                <User2 className="size-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-52 bg-sugar-milk font-sans"
              >
                {profile?.name && (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="grid">
                        <span className="truncate font-medium text-darkout">
                          {profile.name}
                        </span>
                        {profile.email && (
                          <span className="truncate text-xs font-normal">
                            {profile.email}
                          </span>
                        )}
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onClick={() => router.push("/profile")}>
                  <UserCircle /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/orders")}>
                  <Package /> My orders
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/auth/logout")}>
                  <LogOut /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              href="/auth/login"
              className={cn(
                iconButton,
                "w-auto gap-2 px-3 font-sans text-sm font-medium",
              )}
            >
              <User2 className="size-5" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}

          <button
            type="button"
            aria-label={[
              count > 0 ? `Open bag, ${count} items` : "Open bag",
              hasUnsynced && "some items didn't save to your account",
            ]
              .filter(Boolean)
              .join(" — ")}
            onClick={() => setCartOpen(true)}
            className={iconButton}
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 font-sans text-[10px] font-semibold leading-none text-primary-foreground tabular-nums ring-2 ring-sugar-milk">
                {count > 99 ? "99+" : count}
              </span>
            )}
            {hasUnsynced && (
              <span
                aria-hidden
                className="absolute bottom-1 right-1 size-2.5 rounded-full bg-tone-warning ring-2 ring-sugar-milk"
              />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile navigation */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          className="gap-0 bg-sugar-milk p-0 data-[side=left]:w-[85%] data-[side=left]:sm:max-w-xs"
        >
          <SheetHeader className="border-b border-sand px-6 py-5">
            <SheetTitle>
              <Image
                src="/logo.png"
                alt="Mekoko"
                width={105}
                height={42}
                className="h-9 w-auto"
              />
            </SheetTitle>
          </SheetHeader>
          <ul className="flex flex-col px-3 py-4">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-3 font-garamond text-2xl text-darkout transition-colors hover:bg-strawberry-dust hover:text-fluorescent-fire"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto border-t border-sand px-6 py-5 font-sans text-sm">
            {isAuthed ? (
              <div className="grid gap-3">
                <Link
                  href="/orders"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 text-espresso hover:text-fluorescent-fire"
                >
                  <Package className="size-4" /> My orders
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 text-espresso hover:text-fluorescent-fire"
                >
                  <UserCircle className="size-4" /> Profile
                </Link>
              </div>
            ) : (
              <Link
                href="/auth/login"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 font-medium text-espresso hover:text-fluorescent-fire"
              >
                <User2 className="size-4" /> Sign in or create an account
              </Link>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        isAuthed={isAuthed}
      />
    </header>
  );
};
