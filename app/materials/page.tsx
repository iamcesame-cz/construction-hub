"use client";
import { getMaterials } from "@/lib/db";
import { formatCurrency } from "@/lib/data";
import { MaterialType } from "@/lib/types";
import type { Material } from "@/lib/types";
import KpiCard from "@/components/KpiCard";
import AddRecordForm from "@/components/AddRecordForm";
import { useState, useEffect } from "react";

const typeLabels: Record<MaterialType, string> = {
  cement: "Cement",
  steel: "Steel",
  wood: "Lumber",
  brick: "Brick",
  sand: "Sand/Gravel",
  mix: "Concrete",
  other: "Other",
};

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const load = () =>
    getMaterials().then((m) => {
      setMaterials(m);
      setLoaded(true);
    });

  useEffect(() => {
    load();
  }, []);

  if (!loaded) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Loading materials…</p>;
  }

  const filtered = typeFilter === "all" ? materials : materials.filter((m) => m.type === typeFilter);
  const lowStockItems = materials.filter((m) => m.quantity <= m.min_stock);
  const totalInventoryValue = materials.reduce((s, m) => s + m.quantity * m.price_per_unit, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Materials</h1>

      <div className="max-w-2xl">
        <AddRecordForm
          title="New Material"
          idPrefix="MAT"
          table="materials"
          fields={[
            { name: "name", label: "Name", required: true },
            { name: "type", label: "Type", type: "select", options: typeLabels },
            { name: "quantity", label: "Quantity", type: "number" },
            { name: "unit", label: "Unit (e.g. tons, pcs)" },
            { name: "price_per_unit", label: "Price/Unit", type: "number" },
            { name: "supplier", label: "Supplier" },
            { name: "warehouse", label: "Warehouse" },
            { name: "min_stock", label: "Min Stock", type: "number" },
          ]}
          defaults={{ type: "other" }}
          onAdded={load}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Items" value={String(materials.length)} sub="" variant="white" />
        <KpiCard label="Inventory Value" value={formatCurrency(totalInventoryValue)} sub="" variant="navy" />
        <KpiCard label="Low Stock" value={String(lowStockItems.length)} sub="" variant="amber" />
        <KpiCard label="Critical" value={String(lowStockItems.filter((m) => m.quantity === 0).length)} sub="" variant="rose" />
      </div>

      <div className="flex gap-2 flex-wrap">
        {["all", ...Object.keys(typeLabels)].map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              typeFilter === t
                ? "bg-[#00004d] text-white"
                : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-[#9696e9]"
            }`}
          >
            {t === "all" ? "All" : typeLabels[t as MaterialType]}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">SKU</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Name</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Type</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Quantity</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Price/Unit</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Total Cost</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Supplier</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Warehouse</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.map((m) => {
              const total = m.quantity * m.price_per_unit;
              const stockRatio = m.min_stock > 0 ? m.quantity / m.min_stock : 1;
              const rowClass =
                stockRatio < 0.3
                  ? "bg-red-50 dark:bg-red-900/10"
                  : stockRatio < 1
                  ? "bg-orange-50 dark:bg-orange-900/10"
                  : "";
              return (
                <tr key={m.id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors ${rowClass}`}>
                  <td className="px-4 py-3 font-mono text-xs text-gray-400">{m.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{m.name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{typeLabels[m.type]}</td>
                  <td className="px-4 py-3">
                    <span className={stockRatio < 1 ? "text-red-600 dark:text-red-400 font-semibold" : "text-gray-900 dark:text-white"}>
                      {m.quantity.toLocaleString("en-US")} {m.unit}
                    </span>
                    {stockRatio < 1 && <span className="text-xs text-gray-400 ml-1">(min. {m.min_stock})</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatCurrency(m.price_per_unit)}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{formatCurrency(total)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{m.supplier}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{m.warehouse}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
