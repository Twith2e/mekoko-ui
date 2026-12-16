"use client";

import { AxiosError } from "axios";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { getToken } from "../auth";
import { useProfile } from "./useAuth";

const noopSubscribe = () => () => {};

/**
 * For signed-in-only pages: sends the shopper to sign in (and back here
 * afterwards) when there is no token or the session has run out.
 */
export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  // null during the server render, then whether a token is stored.
  const hasToken = useSyncExternalStore<boolean | null>(noopSubscribe, () => !!getToken(), () => null);
  const profile = useProfile();

  const sessionEnded = (profile.error as AxiosError | null)?.response?.status === 401;
  const mustSignIn = hasToken === false || sessionEnded;

  useEffect(() => {
    if (mustSignIn) router.replace(`/auth/login?next=${encodeURIComponent(pathname)}`);
  }, [mustSignIn, pathname, router]);

  return { profile: profile.data, ready: !!hasToken && !mustSignIn };
}
