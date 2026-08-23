"use client";

import { LogOut, Package, ShoppingBag, User2, UserCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useProfile } from "../_lib/hooks/useAuth";
import { useCart } from "../_lib/cart/CartContext";
import { useServerCart } from "../_lib/hooks/useCart";
import { CartDrawer } from "./CartDrawer";
import Image from "next/image";


export const Navbar = () => {
  const { data: profile } = useProfile();
  const { count: localCount } = useCart();
  const [open, setOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isAuthed = !!profile;

  // Same query key as CartDrawer's — shares the cache, no extra network call.
  const serverCart = useServerCart();
  const serverCount = (serverCart.data ?? []).reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const count = isAuthed ? serverCount : localCount;

  // Close the dropdown on outside click.
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <header className="fixed w-full bg-sugar-milk z-50">
      <nav className="flex justify-between items-center py-3 px-4 sm:px-6 lg:px-12 bg-green border-b border-b-[#999]">
        <div>
          <Image src="/logo.png" alt="Mekoko" width="100" height="100" className="h-10 w-30 object-contain" />
        </div>
        <div className="font-garamond text-espresso gap-12 hidden">
          <Link className="hover:text-fluorescent-fire" href="/">
            <span>Shop</span>
          </Link>
          <Link className="hover:text-fluorescent-fire" href="/">
            <span>About</span>
          </Link>
          <Link className="hover:text-fluorescent-fire" href="/">
            <span>FAQ</span>
          </Link>
        </div>
        <div className="text-fluorescent-fire gap-5 flex items-center">
          <button
            type="button"
            aria-label="Open cart"
            onClick={() => setCartOpen(true)}
            className="relative hover:bg-terracotta hover:text-white h-7 w-7 flex items-center justify-center rounded-full"
          >
            <ShoppingBag size={20} />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-fluorescent-fire px-1 text-[10px] font-semibold leading-none text-white">
                {count}
              </span>
            )}
          </button>

          {isAuthed ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="hover:bg-terracotta hover:text-white h-7 w-7 flex items-center justify-center rounded-full"
              >
                <User2 size={20} />
              </button>

              {open && (
                <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-sand bg-sugar-milk shadow-lg animate-fade-in">
                  <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-4 py-3 text-sm text-espresso hover:bg-strawberry-dust"
                  >
                    <UserCircle size={18} />
                    <span>Profile</span>
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 border-t border-sand px-4 py-3 text-sm text-espresso hover:bg-strawberry-dust"
                  >
                    <Package size={18} />
                    <span>My Orders</span>
                  </Link>
                  <Link
                    href="/auth/logout"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 border-t border-sand px-4 py-3 text-sm text-espresso hover:bg-strawberry-dust"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <Link
              aria-label="Log in or sign up"
              className="hover:bg-terracotta hover:text-white h-7 w-7 flex items-center justify-center rounded-full"
              href="/auth/login"
            >
              <User2 size={20} />
            </Link>
          )}
        </div>
      </nav>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        isAuthed={isAuthed}
      />
    </header>
  );
};
