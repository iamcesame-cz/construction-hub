import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents/partialPrefetching removed: not supported on Cloudflare
  // Workers (render hangs on setTimeout-dependent promise -> 500/1101 on /login)
  // NEXT_PUBLIC_* are inlined into the client bundle at `next build` time, so they
  // must be present in the build environment (Cloudflare's isn't). Fall back to the
  // public values (Supabase URL + publishable key are public by design); a real
  // .env or CI var wins when present.
  env: {
    NEXT_PUBLIC_SUPABASE_URL:
      process.env.NEXT_PUBLIC_SUPABASE_URL ??
      "https://oonvfnzvyzocwpleufxl.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      "sb_publishable_bm4-BbNAvI_YUjREBqRoEA_dadnq__N",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
