"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params?.get("next") || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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
    "w-full px-3 py-2 rounded-xl border border-[#e2e8f0] bg-white text-[#0f172a] text-sm focus:outline-none focus:ring-2 focus:ring-[#9696e9]";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f6f7fb] p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-white border border-[#e2e8f0] rounded-2xl p-8 space-y-4"
      >
        <div className="text-center space-y-1">
          <h1 className="text-lg font-bold text-[#00004d] tracking-tight">
            Construction Control Hub
          </h1>
          <p className="text-xs text-slate-500">Sign in to continue</p>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-gray-500 font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
            required
            autoComplete="email"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-gray-500 font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            required
            autoComplete="current-password"
          />
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="w-full px-4 py-2 rounded-xl bg-[#00004d] text-white text-sm font-medium hover:bg-[#000066] disabled:opacity-50"
        >
          {saving ? "Signing in…" : "Sign in"}
        </button>
      </form>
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
