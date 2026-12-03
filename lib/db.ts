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

export async function addRecord(
  table: string,
  row: Record<string, unknown>
): Promise<void> {
  const { error } = await getSupabase().from(table).insert(row as never);
  if (error) throw new Error(error.message);
}

export async function updateRecord(
  table: string,
  id: string,
  row: Record<string, unknown>
): Promise<void> {
  const { error } = await getSupabase().from(table).update(row as never).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteRecord(table: string, id: string): Promise<void> {
  const { error } = await getSupabase().from(table).delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteAll(table: string): Promise<void> {
  // Supabase rejects an unfiltered delete; neq("") matches every row.
  const { error } = await getSupabase().from(table).delete().neq("id", "");
  if (error) throw new Error(error.message);
}
