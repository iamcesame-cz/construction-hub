"use client";
import { getProjects } from "@/lib/db";
import { formatCurrency, statusLabel, formatDate } from "@/lib/data";
import type { Project } from "@/lib/types";
import AddRecordForm from "@/components/AddRecordForm";
import { useState, useEffect } from "react";

const projectFields = [
  { name: "name", label: "Name", required: true },
  { name: "status", label: "Status", type: "select", options: { active: "Active", paused: "Paused", completed: "Completed", cancelled: "Cancelled" } },
  { name: "manager", label: "Manager" },
  { name: "budget", label: "Budget", type: "number" },
  { name: "end_date", label: "End Date", type: "date" },
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = () =>
    getProjects().then((p) => {
      setProjects(p);
      setLoaded(true);
    });

  useEffect(() => {
    load();
  }, []);

  if (!loaded) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Loading projects…</p>;
  }

  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = projects.reduce((s, p) => s + p.spent, 0);
  const activeCount = projects.filter((p) => p.status === "active").length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Projects</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Projects</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{projects.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Budget</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">{formatCurrency(totalBudget)}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Spent</p>
          <p className="text-xl font-bold text-[#00004d] mt-1">{formatCurrency(totalSpent)}</p>
        </div>
      </div>

      <div className="max-w-2xl">
        <AddRecordForm title="New Project" idPrefix="PRJ" table="projects" fields={projectFields as any} defaults={{ status: "active" }} />
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">ID</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Name</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Progress</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Budget</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Manager</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Deadline</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-gray-400">{p.id}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900 dark:text-white">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.address}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    p.status === "active" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                    p.status === "paused" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" :
                    p.status === "completed" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                    "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                  }`}>
                    {statusLabel(p.status)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden w-20">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${p.progress}%`, background: p.progress >= 80 ? "#10b981" : p.progress >= 50 ? "#9696e9" : "#f59e0b" }}
                      />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400">{p.progress}%</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="text-gray-900 dark:text-white font-medium">{formatCurrency(p.budget)}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(p.spent)}</p>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{p.manager}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(p.end_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <div key={p.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs text-gray-400 font-mono">{p.id}</p>
                <h3 className="font-semibold text-gray-900 dark:text-white">{p.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">📍 {p.address}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                p.status === "active" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                p.status === "paused" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" :
                p.status === "completed" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
              }`}>
                {statusLabel(p.status)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mb-3 line-clamp-2">{p.description}</p>
            <div className="mb-3">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Progress</span>
                <span className="font-semibold">{p.progress}%</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${p.progress}%`, background: p.progress >= 80 ? "#10b981" : p.progress >= 50 ? "#9696e9" : "#f59e0b" }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-800">
              <span>👤 {p.manager}</span>
              <span>📅 {formatDate(p.end_date)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
