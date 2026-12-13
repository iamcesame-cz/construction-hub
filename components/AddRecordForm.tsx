"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addRecord } from "@/lib/db";

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "select";
  options?: Record<string, string>;
  required?: boolean;
};

export default function AddRecordForm({
  title,
  idPrefix,
  table,
  fields,
  defaults,
  onAdded,
}: {
  title: string;
  idPrefix: string;
  table: string;
  fields: FieldDef[];
  defaults?: Record<string, string>;
  onAdded?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState<Record<string, string>>({ ...defaults });

  const set = (n: string, v: string) => setValues((s) => ({ ...s, [n]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const row: Record<string, unknown> = { id: `${idPrefix}-${Date.now()}` };
      for (const f of fields) {
        const v = values[f.name] ?? "";
        row[f.name] = f.type === "number" ? Number(v || 0) : v;
      }
      for (const k of Object.keys(defaults ?? {})) {
        if (!(k in row)) row[k] = defaults![k];
      }
      await addRecord(table, row);
      setValues({ ...defaults });
      router.refresh();
      onAdded?.();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "px-3 py-2 rounded-xl border border-slate-200/60 bg-white/80 text-[#0f172a] text-sm focus:outline-none focus:ring-2 focus:ring-[#3b9de0]/40 focus:border-[#3b9de0] transition-colors";

  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        title={`Open the form to add a new ${title.toLowerCase()}`}
        className="card-lift glass px-4 py-2 rounded-lg bg-gradient-to-br from-[#0b1f3a] to-[#1d4f8b]/80 text-white text-sm font-medium shadow-[0_6px_16px_-6px_rgba(11,31,58,0.3)] hover:shadow-[0_10px_20px_-6px_rgba(11,31,58,0.4)]"
      >
        + {title}
      </button>
    );

  return (
    <div className="glass rounded-2xl p-5">
      <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fields.map((f) => (
              <div key={f.name} className="flex flex-col gap-1">
                <label className="text-xs text-gray-500 font-medium">
                  {f.label}
                  {f.required ? " *" : ""}
                </label>
                {f.type === "select" ? (
                  <select
                    value={values[f.name] ?? ""}
                    onChange={(e) => set(f.name, e.target.value)}
                    className={inputCls}
                    required={f.required}
                  >
                    {Object.entries(f.options ?? {}).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={f.type ?? "text"}
                    value={values[f.name] ?? ""}
                    onChange={(e) => set(f.name, e.target.value)}
                    className={inputCls}
                    required={f.required}
                  />
                )}
              </div>
            ))}
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              title="Save the new record"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-gradient-to-br from-[#0b1f3a]/90 to-[#1d4f8b]/90 text-white text-sm font-medium hover:shadow-[0_8px_18px_-6px_rgba(11,31,58,0.5)] transition-shadow disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              title="Cancel and close the form"
              onClick={() => setOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200/60 text-sm text-gray-600 hover:bg-slate-50/30 hover:border-slate-300/50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
    </div>
  );
}
