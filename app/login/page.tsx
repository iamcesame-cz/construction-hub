"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/db";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params?.get("next") || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function googleSignIn() {
    setGoogleLoading(true);
    setError("");
    try {
      const { error } = await getSupabase().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (error) throw error;
      // On success Supabase redirects the browser to Google, then back to
      // /auth/callback which sets the session cookie.
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
      setGoogleLoading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Login failed");
      }
      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setSaving(false);
    }
  }

  const inputCls =
    "w-full px-4 py-3 rounded-xl border border-white/20 bg-white/80 backdrop-blur text-[#0f172a] text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#9696e9] focus:border-transparent transition-all duration-300";
  const labelCls = "text-xs text-slate-600 font-medium tracking-wide uppercase";

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center bg-[#f6f7fb] p-4">
      {/* Animated gradient blobs (CSS-only, no JS) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full blur-3xl opacity-60 motion-safe:animate-[float1_16s_ease-in-out_infinite]"
          style={{ background: "radial-gradient(circle at 30% 30%, #9696e9, transparent 65%)" }}
        />
        <div
          className="absolute -bottom-48 -right-32 h-[520px] w-[520px] rounded-full blur-3xl opacity-50 motion-safe:animate-[float2_20s_ease-in-out_infinite]"
          style={{ background: "radial-gradient(circle at 70% 70%, #00004d, transparent 65%)" }}
        />
        <div
          className="absolute top-1/3 right-1/4 h-64 w-64 rounded-full blur-3xl opacity-30 motion-safe:animate-[float1_12s_ease-in-out_infinite-reverse]"
          style={{ background: "radial-gradient(circle at 50% 50%, #c7c7f5, transparent 65%)" }}
        />
      </div>

      <style>{`
        @keyframes float1 { 0%,100% { transform: translate(0,0) } 50% { transform: translate(60px,-40px) } }
        @keyframes float2 { 0%,100% { transform: translate(0,0) } 50% { transform: translate(-50px,40px) } }
        @keyframes riseIn { from { opacity:0; transform: translateY(14px) } to { opacity:1; transform: translateY(0) } }
      `}</style>

      {/* Glass card */}
      <div className="motion-safe:animate-[riseIn_.7s_ease_both] relative w-full max-w-sm rounded-3xl border border-white/60 bg-white/75 backdrop-blur-xl shadow-[0_24px_60px_-20px_rgba(0,0,77,0.35)] p-8 space-y-6">
        {/* Logo mark */}
        <div className="flex flex-col items-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-[#00004d] flex items-center justify-center shadow-lg shadow-[#00004d]/25 motion-safe:animate-pulse">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M3 21h18M5 21V8l7-5 7 5v13" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9 21v-6h6v6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-lg font-bold text-[#00004d] tracking-tight">Construction Control Hub</h1>
          <p className="text-xs text-slate-500">Sign in to continue</p>
        </div>

        <div className="space-y-4">
          {/* Google OAuth (Supabase) */}
          <button
            type="button"
            onClick={googleSignIn}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 shadow-sm hover:shadow-md hover:-translate-y-px active:translate-y-0 transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
              <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.3v3.1A12 12 0 0 0 12 24z" />
              <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.8V6.5H1.3a12 12 0 0 0 0 11l4.1-3.1z" />
              <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l2.7-2.6A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.3 6.5l4.1 3.1C6.3 6.8 8.9 4.7 12 4.7z" />
            </svg>
            {googleLoading ? "Redirecting to Google…" : "Continue with Google"}
          </button>

          <div className="flex items-center gap-3 text-[11px] uppercase tracking-widest text-slate-400">
            <span className="flex-1 h-px bg-slate-200" />
            or with email
            <span className="flex-1 h-px bg-slate-200" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className={labelCls}>Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                required
                autoComplete="email"
                placeholder="you@company.com"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="password" className={labelCls}>Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                required
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </div>
            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>
            )}
            <button
              type="submit"
              disabled={saving}
              className="w-full px-4 py-3 rounded-xl bg-[#00004d] text-white text-sm font-medium shadow-lg shadow-[#00004d]/25 hover:bg-[#000066] hover:-translate-y-px active:translate-y-0 transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none"
            >
              {saving ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-slate-400">
          Authorized team members only · Sessions expire after 7 days
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
