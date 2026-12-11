import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Dummy cache: this dashboard loads data client-side from Supabase, so there's
// no need for a persistent R2 incremental cache. Drop in r2-incremental-cache
// here later if ISR / partial prerendering revalidation needs to survive deploys.
export default defineCloudflareConfig();
