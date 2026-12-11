import { createClient } from "@supabase/supabase-js";
import type { Project, Task, Worker, Material, FinancialEntry, Alert } from "@/lib/types";

let client: ReturnType<typeof createClient> | null = null;

export function getSupabase() {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
  }
  return client;
}

// Server-side only. Uses the service-role key (bypasses RLS) when available so
// writes from the authenticated API routes succeed; falls back to the public
// key so a missing service key never breaks reads. Never import from a client
// component — the service key must not ship to the browser.
let adminClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseAdmin() {
  if (!adminClient) {
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
    adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      key,
    );
  }
  return adminClient;
}

export async function getProjects(): Promise<Project[]> {
  const { data } = await getSupabase().from("projects").select("*").order("id");
  return data ?? [];
}

export async function getTasks(): Promise<Task[]> {
  const { data } = await getSupabase().from("tasks").select("*").order("id");
  return data ?? [];
}

export async function getWorkers(): Promise<Worker[]> {
  const { data } = await getSupabase().from("workers").select("*").order("id");
  return data ?? [];
}

export async function getMaterials(): Promise<Material[]> {
  const { data } = await getSupabase().from("materials").select("*").order("id");
  return data ?? [];
}

export async function getFinances(): Promise<FinancialEntry[]> {
  const { data } = await getSupabase().from("finances").select("*").order("date", { ascending: false });
  return data ?? [];
}

export async function getAlerts(): Promise<Alert[]> {
  const { data } = await getSupabase().from("alerts").select("*").order("id");
  return data ?? [];
}

// Writes go through server routes that require the session cookie, so the
// browser never writes to Supabase with the public key.
async function apiFetch(path: string, init: RequestInit): Promise<void> {
  const res = await fetch(path, { credentials: "same-origin", ...init });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Save failed (${res.status})`);
  }
}

export async function addRecord(
  table: string,
  row: Record<string, unknown>
): Promise<void> {
  await apiFetch(`/api/records/${table}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(row),
  });
}

export async function updateRecord(
  table: string,
  id: string,
  row: Record<string, unknown>
): Promise<void> {
  await apiFetch(`/api/records/${table}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(row),
  });
}

export async function deleteRecord(table: string, id: string): Promise<void> {
  await apiFetch(`/api/records/${table}/${id}`, { method: "DELETE" });
}

export async function deleteAll(table: string): Promise<void> {
  await apiFetch(`/api/records/${table}`, { method: "DELETE" });
}
