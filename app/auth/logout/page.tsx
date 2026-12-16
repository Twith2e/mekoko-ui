"use client";

import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useLogout } from "@/app/_lib/hooks/useAuth";

export default function LogoutPage() {
  const router = useRouter();
  const logout = useLogout();
  const started = useRef(false);

  useEffect(() => {
    // Strict mode runs effects twice in development; sign out once.
    if (started.current) return;
    started.current = true;
    logout().finally(() => router.replace("/"));
  }, [logout, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-sugar-milk font-sans">
      <p className="flex items-center gap-3 text-espresso" role="status">
        <Loader className="size-5 animate-spin" />
        <span className="font-garamond text-xl">Signing you out…</span>
      </p>
    </main>
  );
}
