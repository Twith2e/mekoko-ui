"use client";

import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Navbar } from "../_components/Navbar";
import { getToken } from "../_lib/auth";
import { useProfile } from "../_lib/hooks/useAuth";

export default function ProfilePage() {
  const router = useRouter();
  const { data: profile, isLoading, isError } = useProfile();

  useEffect(() => {
    // Not authenticated (no token, or /profile/me returned 401).
    if (!getToken() || isError) {
      router.replace("/auth/login");
    }
  }, [isError, router]);

  return (
    <>
      <Navbar />
      <section className="min-h-screen bg-orange-albedo px-12 pt-32">
        {isLoading || !profile ? (
          <div className="flex items-center gap-3 text-espresso">
            <Loader className="h-5 w-5 animate-spin" />
            <span className="font-garamond text-lg">Loading your profile…</span>
          </div>
        ) : (
          <div className="max-w-md rounded-3xl border border-sand bg-white/90 p-8 shadow-sm">
            <h1 className="font-garamond text-4xl font-medium text-fluorescent-fire">
              Hi, {profile.name?.split(" ")[0] ?? profile.name}
            </h1>
            <dl className="mt-6 space-y-4 text-espresso">
              <div>
                <dt className="text-xs uppercase tracking-wide text-elkhound">
                  Name
                </dt>
                <dd className="text-lg">{profile.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-elkhound">
                  Email
                </dt>
                <dd className="text-lg">{profile.email}</dd>
              </div>
              {profile.date_joined && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-elkhound">
                    Joined
                  </dt>
                  <dd className="text-lg">{profile.date_joined}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </section>
    </>
  );
}
