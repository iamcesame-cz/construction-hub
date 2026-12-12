import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

// Auth env vars are passed to middleware via wrangler vars; Next middleware on
// Workers runs with the worker env, locally via .env.local.
export async function middleware(req: NextRequest) {
  const secret = process.env.AUTH_SECRET;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const ok = await verifySessionToken(token, secret ?? "");

  if (ok) return NextResponse.next();

  const login = new URL("/login", req.url);
  login.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(login);
}

export const config = {
  // Exclude login, Google OAuth callback, all API routes (they return 401, not
  // a redirect), and Next internals.
  matcher: ["/((?!login|auth|api|_next|favicon.ico).*)"],
};
