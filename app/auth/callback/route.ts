import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE } from "@/lib/auth";

// Google OAuth callback (Supabase): exchange the ?code=… for a Supabase
// session, then issue the same cch_session cookie as the email/password flow
// so middleware (unchanged) accepts the user everywhere.
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const next = req.nextUrl.searchParams.get("next") ?? "/";
  const base = req.nextUrl.origin;

  const secret = process.env.AUTH_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!code || !secret || !supabaseUrl || !supabaseKey) {
    return NextResponse.redirect(new URL("/login?error=oauth_config", base));
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/login?error=oauth_failed", base));
  }

  const token = await createSessionToken(secret);
  const res = NextResponse.redirect(new URL(next, base));
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}
