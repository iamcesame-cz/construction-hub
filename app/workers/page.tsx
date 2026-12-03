"use client";
import { getWorkers } from "@/lib/db";
import { formatCurrency } from "@/lib/data";
import { Role } from "@/lib/types";
import type { Worker } from "@/lib/types";
import KpiCard from "@/components/KpiCard";
import AddRecordForm from "@/components/AddRecordForm";
import { useState, useEffect } from "react";

const roleLabels: Record<Role, string> = {
  manager: "Manager",
  foreman: "Foreman",
  worker: "Worker",
  engineer: "Engineer",
  driver: "Driver",
};

export default function WorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const load = () =>
    getWorkers().then((w) => {
      setWorkers(w);
      setLoaded(true);
    });

  useEffect(() => {
    load();
  }, []);

  if (!loaded) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Loading workers…</p>;
  }

  const filtered = roleFilter === "all" ? workers : workers.filter((w) => w.role === roleFilter);

  const roleCounts: Record<string, number> = {};
  workers.forEach((w) => { roleCounts[w.role] = (roleCounts[w.role] || 0) + 1; });
  const totalDailyCost = workers.reduce((s, w) => s + w.daily_rate, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Workers</h1>

      <div className="max-w-2xl">
        <AddRecordForm
          title="New Worker"
          idPrefix="W"
          table="workers"
          fields={[
            { name: "name", label: "Name", required: true },
            { name: "role", label: "Role", type: "select", options: roleLabels },
            { name: "phone", label: "Phone" },
            { name: "company", label: "Company" },
            { name: "daily_rate", label: "Daily Rate", type: "number" },
          ]}
          defaults={{ role: "worker" }}
          onAdded={load}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total in System" value={String(workers.length)} sub="" variant="white" />
        <KpiCard label="Foremen" value={String(roleCounts.foreman || 0)} sub="" variant="amber" />
        <KpiCard label="Workers" value={String(roleCounts.worker || 0)} sub="" variant="navy" />
        <KpiCard label="Daily Cost" value={formatCurrency(totalDailyCost)} sub="" variant="rose" />
      </div>

      <div className="flex gap-2 flex-wrap">
        {["all", ...Object.keys(roleLabels)].map((r) => (
          <button
            key={r}
            onClick={() => setRoleFilter(r)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              roleFilter === r
                ? "bg-[#00004d] text-white"
                : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-[#9696e9]"
            }`}
          >
            {r === "all" ? "All" : roleLabels[r as Role]} ({roleCounts[r] || 0})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((w) => (
          <div
            key={w.id}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00004d] to-[#9696e9] flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                {w.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 dark:text-white">{w.name}</p>
                <p className="text-xs text-gray-500">{roleLabels[w.role]}</p>
                <p className="text-xs text-gray-400 mt-0.5">{w.company}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900 dark:text-white">{w.rating}⭐</p>
                <p className="text-xs text-gray-400">{w.tasks_completed} tasks</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-sm">
              <span className="text-gray-500">📞 {w.phone}</span>
              <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(w.daily_rate)}/day</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
