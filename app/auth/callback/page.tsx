"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function CallbackContent() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params?.get("next") || "/";

  useEffect(() => {
    const hash = window.location.hash;
    const fragment = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
    const accessToken = fragment.get("access_token");

    if (!accessToken) {
      router.replace("/login?error=oauth_config");
      return;
    }

    fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ access_token: accessToken }),
    })
      .then(async (res) => {
        if (res.ok) {
          router.replace(next);
        } else {
          router.replace("/login?error=oauth_failed");
        }
      })
      .catch(() => router.replace("/login?error=oauth_failed"));
  }, [next, router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-white text-slate-600 text-sm font-medium">
      Completing sign in...
    </div>
  );
}

export default function AuthCallback() {
  return (
    <Suspense fallback={null}>
      <CallbackContent />
    </Suspense>
  );
}
