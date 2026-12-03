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
    "px-3 py-2 rounded-xl border border-[#e2e8f0] bg-white text-[#0f172a] text-sm focus:outline-none focus:ring-2 focus:ring-[#9696e9]";

  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-lg bg-[#00004d] text-white text-sm font-medium hover:bg-[#000066] transition-colors"
      >
        + {title}
      </button>
    );

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5">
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
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#00004d] text-white text-sm font-medium hover:bg-[#000066] disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
    </div>
  );
}
