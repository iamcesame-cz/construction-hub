"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/db";

const iconCls = "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400";
const MailIcon = () => (
  <svg className={iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);
const LockIcon = ({ small }: { small?: boolean }) => (
  <svg className={small ? "mt-0.5 h-3.5 w-3.5 shrink-0 text-white/35" : iconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
const LogInIcon = () => (
  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" x2="3" y1="12" y2="12" />
  </svg>
);
const CheckIcon = () => (
  <svg className="h-3 w-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

// Split-screen auth layout ported from the Base44 Construction Control Hub
// export: navy brand panel on the left, sign-in form on the right.
const FEATURES = [
  "Project monitoring, procurement and finance in one record",
  "Requests routed through a controlled approval trail",
  "Independent internal audit with tamper-evident logging",
];

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function BrandMark({ inverted }: { inverted?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className="h-12 w-12 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill={inverted ? "rgba(255,255,255,0.09)" : "#0b1f3a"} />
      {inverted ? (
        <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      ) : null}
      <path d="M10 14.9 20 9l10 5.9" fill="none" stroke="#3b9de0" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="11.6" y="18" width="4.7" height="12.5" rx="1.4" fill="#ffffff" opacity="0.55" />
      <rect x="17.65" y="15.4" width="4.7" height="15.1" rx="1.4" fill="#ffffff" />
      <rect x="23.7" y="20.6" width="4.7" height="9.9" rx="1.4" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

function BrandLockup({ inverted, showTagline = true }: { inverted?: boolean; showTagline?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <BrandMark inverted={inverted} />
      <div className="min-w-0 leading-tight">
        <p className={`truncate text-[18px] font-bold tracking-[-0.02em] ${inverted ? "text-white" : "text-slate-900"}`}>
          Construction Control Hub
        </p>
        {showTagline ? (
          <p className={`mt-1 text-[9.5px] font-semibold uppercase tracking-[0.24em] ${inverted ? "text-white/45" : "text-slate-400"}`}>
            Internal operations platform
          </p>
        ) : null}
      </div>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params?.get("next") || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // If redirected back to /login with an #access_token fragment from Google/Supabase,
  // exchange it immediately without forcing the user to click again.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || !hash.includes("access_token")) return;
    const fragment = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
    const accessToken = fragment.get("access_token");
    if (!accessToken) return;

    setGoogleLoading(true);
    fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ access_token: accessToken }),
    })
      .then(async (res) => {
        if (res.ok) {
          router.replace(next);
        } else {
          setGoogleLoading(false);
        }
      })
      .catch(() => setGoogleLoading(false));
  }, [next, router]);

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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in with Google");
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
        throw new Error(data.error || "Invalid email or password");
      }
      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password");
      setSaving(false);
    }
  }

  const inputCls =
    "h-12 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3b9de0]/40 focus:border-[#3b9de0] transition-colors";

  return (
    <div className="grid min-h-dvh bg-white text-slate-900 lg:grid-cols-[1.05fr_1fr]">
      {/* Navy brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0b1f3a] px-12 py-11 lg:flex xl:px-16 xl:py-14">
        <div className="pointer-events-none absolute inset-0 opacity-70" aria-hidden="true">
          <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M32 0H0v32" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div
          className="pointer-events-none absolute -left-24 top-1/3 h-[420px] w-[420px] rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(59,157,224,0.35), transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="relative">
          <BrandLockup inverted />
        </div>

        <div className="relative max-w-lg">
          <h2 className="text-[30px] font-bold leading-[1.18] tracking-[-0.03em] text-white xl:text-[38px]">
            One controlled workspace for construction operations.
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-white/55 xl:text-[15px]">
            Replace scattered chat threads and manual logs with structured project records, routed approvals,
            monitored budgets, and an independent internal audit trail.
          </p>
          <ul className="mt-8 space-y-3.5">
            {FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-[13.5px] leading-relaxed text-white/75">
                <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <CheckIcon />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <LockIcon small />
          <p className="text-[11.5px] leading-relaxed text-white/40">
            Authorised personnel only. Access is role-based and enforced by the database. Every critical action is
            recorded in the audit trail.
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-dvh flex-col bg-white">
        <div className="border-b border-slate-100 px-5 py-3.5 lg:hidden">
          <BrandLockup showTagline={false} />
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-9 sm:px-8 sm:py-12">
          <div className="w-full max-w-[400px]">
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                <LogInIcon />
                Secure access
              </span>
              <span className="inline-flex items-center rounded-full bg-[#e8f2fc] px-2.5 py-1 text-[11px] font-semibold text-[#1d7ec2]">
                Role-based workspace
              </span>
            </div>

            <h1 className="text-[26px] font-bold tracking-[-0.03em] text-slate-900 sm:text-[30px]">Welcome back</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">Log in to your account</p>

            <div className="mt-7">
              {error && (
                <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={googleSignIn}
                disabled={googleLoading}
                title="Sign in with your Google account"
                className="mb-6 card-lift flex h-12 w-full items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 shadow-sm hover:border-slate-400 hover:shadow-md disabled:opacity-50 disabled:pointer-events-none transition-all"
              >
                <GoogleIcon />
                <span className="ml-2">{googleLoading ? "Redirecting to Google…" : "Continue with Google"}</span>
              </button>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-3 text-slate-400">or</span>
                </div>
              </div>

              <form onSubmit={submit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="login-email" className="text-sm font-medium text-slate-900">
                    Email
                  </label>
                  <div className="relative">
                    <MailIcon />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="text-sm font-medium text-slate-900">
                      Password
                    </label>
                    <span title="Recover your password (coming soon)" className="text-xs text-[#3b9de0] hover:underline cursor-pointer">Forgot password?</span>
                  </div>
                  <div className="relative">
                    <LockIcon />
                    <input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputCls}
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  title="Log in with your email and password"
                  className="card-lift flex h-12 w-full items-center justify-center rounded-lg bg-gradient-to-br from-[#0b1f3a] to-[#1d4f8b] text-sm font-medium text-white shadow-[0_8px_18px_-8px_rgba(11,31,58,0.6)] hover:shadow-[0_12px_24px_-8px_rgba(11,31,58,0.7)] disabled:opacity-50 disabled:pointer-events-none transition-all"
                >
                  {saving ? "Logging in..." : "Log in"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-500">
                Don&apos;t have an account?{" "}
                <span title="Create a new account (coming soon)" className="font-medium text-[#3b9de0] hover:underline cursor-pointer">Create one</span>
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-center text-xs text-slate-400">
          Authorised team members only · Sessions expire after 7 days
        </div>
      </main>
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
