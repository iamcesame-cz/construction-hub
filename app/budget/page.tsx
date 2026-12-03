"use client";
import { getProjects, getFinances } from "@/lib/db";
import { formatCurrency } from "@/lib/data";
import type { Project, FinancialEntry } from "@/lib/types";
import KpiCard from "@/components/KpiCard";
import AddRecordForm from "@/components/AddRecordForm";
import { useState, useEffect } from "react";

const projectMap: Record<string, { name: string }> = {};

export default function BudgetPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [finances, setFinances] = useState<FinancialEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string>("all");

  const load = () =>
    Promise.all([getProjects(), getFinances()]).then(([p, f]) => {
      setProjects(p);
      setFinances(f);
      setLoaded(true);
    });

  useEffect(() => {
    load();
  }, []);

  if (!loaded) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Loading budget…</p>;
  }

  projects.forEach((p) => (projectMap[p.id] = { name: p.name }));
  const filtered = selectedProject === "all" ? finances : finances.filter((f) => f.project_id === selectedProject);

  const totalIncome = finances.filter((f) => f.type === "income").reduce((s, f) => s + f.amount, 0);
  const totalExpense = finances.filter((f) => f.type === "expense").reduce((s, f) => s + f.amount, 0);
  const balance = totalIncome - totalExpense;

  const expenseByProject: Record<string, number> = {};
  finances.filter((f) => f.type === "expense").forEach((f) => {
    expenseByProject[f.project_id] = (expenseByProject[f.project_id] || 0) + f.amount;
  });

  const incomeByProject: Record<string, number> = {};
  finances.filter((f) => f.type === "income").forEach((f) => {
    incomeByProject[f.project_id] = (incomeByProject[f.project_id] || 0) + f.amount;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Budget & Finance</h1>

      <div className="max-w-2xl">
        <AddRecordForm
          title="New Transaction"
          idPrefix="FN"
          table="finances"
          fields={[
            { name: "project_id", label: "Project", type: "select", options: Object.fromEntries(projects.map((p) => [p.id, `${p.id} · ${p.name}`])), required: true },
            { name: "type", label: "Type", type: "select", options: { income: "Income", expense: "Expense" } },
            { name: "category", label: "Category" },
            { name: "amount", label: "Amount", type: "number", required: true },
            { name: "date", label: "Date", type: "date" },
            { name: "description", label: "Description" },
          ]}
          defaults={{ type: "expense", date: new Date().toISOString().slice(0, 10) }}
          onAdded={load}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Income" value={formatCurrency(totalIncome)} sub="" variant="white" />
        <KpiCard label="Expenses" value={formatCurrency(totalExpense)} sub="" variant="white" />
        <KpiCard label="Balance" value={formatCurrency(balance)} sub="" variant={balance >= 0 ? "amber" : "rose"} />
        <KpiCard label="Transactions" value={String(finances.length)} sub="" variant="white" />
      </div>

      {/* Project budget overview */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Project Budgets</h2>
        <div className="space-y-4">
          {projects.map((p) => {
            const ratio = p.budget > 0 ? p.spent / p.budget : 0;
            const projectExpenses = expenseByProject[p.id] || 0;
            const projectIncome = incomeByProject[p.id] || 0;
            return (
              <div key={p.id} className="flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {p.name}
                    </p>
                    <span className={`text-xs font-medium ml-2 ${ratio > 1 ? "text-red-600" : ratio > 0.8 ? "text-amber-600" : "text-green-600"}`}>
                      {Math.round(ratio * 100)}%
                    </span>
                  </div>
                  <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(ratio * 100, 100)}%`,
                        background: ratio > 1 ? "#ef4444" : ratio > 0.8 ? "#f59e0b" : "#10b981",
                      }}
                    />
                  </div>
                  <div className="flex justify-between mt-1 text-xs text-gray-500">
                    <span>Budget: {formatCurrency(p.budget)}</span>
                    <span>Spent: {formatCurrency(p.spent)}</span>
                  </div>
                  <div className="flex gap-4 mt-1 text-xs">
                    <span className="text-green-600">+{formatCurrency(projectIncome)}</span>
                    <span className="text-red-600">−{formatCurrency(projectExpenses)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Operations filter */}
      <div className="flex items-center gap-3">
        <label className="text-sm text-gray-600 dark:text-gray-400">Filter by project:</label>
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#9696e9]"
        >
          <option value="all">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Transactions table */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Date</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Project</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Category</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Description</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.map((f) => (
              <tr key={f.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-xs">{new Date(f.date).toLocaleDateString("en-US")}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-400">{f.project_id}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{f.category}</td>
                <td className="px-4 py-3 text-gray-900 dark:text-white">{f.description}</td>
                <td className={`px-4 py-3 text-right font-semibold ${f.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                  {f.type === "income" ? "+" : "−"}{formatCurrency(f.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
