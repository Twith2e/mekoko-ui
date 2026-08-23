"use client";

import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLogout } from "../../_lib/hooks/useAuth";

export default function LogoutPage() {
  const router = useRouter();
  const logout = useLogout();

  useEffect(() => {
    // TODO: call POST /v1/auth/logout here if the API exposes a token
    // revocation endpoint. For dev we just drop the local token.
    logout();
    router.replace("/auth/login");
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="flex min-h-screen items-center justify-center bg-sugar-milk">
      <div className="flex items-center gap-3 text-espresso">
        <Loader className="h-5 w-5 animate-spin" />
        <span className="font-garamond text-lg">Signing out…</span>
      </div>
    </section>
  );
}
