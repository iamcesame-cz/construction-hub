import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/db";
import { requireSession } from "@/lib/guard";

// Only these tables are writable; the table name arrives from the URL, so an
// allow-list stops arbitrary table names reaching Supabase.
const ALLOWED = new Set(["projects", "tasks", "workers", "materials", "finances", "alerts"]);

type Ctx = { params: Promise<{ table: string }> };

export async function POST(req: NextRequest, { params }: Ctx) {
  const denied = await requireSession(req);
  if (denied) return denied;
  const { table } = await params;
  if (!ALLOWED.has(table))
    return NextResponse.json({ error: "Unknown table" }, { status: 400 });
  const row = await req.json().catch(() => null);
  if (!row || typeof row !== "object")
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  const { error } = await getSupabaseAdmin().from(table).insert(row as never);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const denied = await requireSession(req);
  if (denied) return denied;
  const { table } = await params;
  if (!ALLOWED.has(table))
    return NextResponse.json({ error: "Unknown table" }, { status: 400 });
  // Supabase rejects an unfiltered delete; neq("") matches every row.
  const { error } = await getSupabaseAdmin().from(table).delete().neq("id", "");
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
