import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/db";
import { requireSession } from "@/lib/guard";

const ALLOWED = new Set(["projects", "tasks", "workers", "materials", "finances", "alerts"]);

type Ctx = { params: Promise<{ table: string; id: string }> };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const denied = await requireSession(req);
  if (denied) return denied;
  const { table, id } = await params;
  if (!ALLOWED.has(table))
    return NextResponse.json({ error: "Unknown table" }, { status: 400 });
  const row = await req.json().catch(() => null);
  if (!row || typeof row !== "object")
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  const { error } = await getSupabaseAdmin().from(table).update(row as never).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const denied = await requireSession(req);
  if (denied) return denied;
  const { table, id } = await params;
  if (!ALLOWED.has(table))
    return NextResponse.json({ error: "Unknown table" }, { status: 400 });
  const { error } = await getSupabaseAdmin().from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
