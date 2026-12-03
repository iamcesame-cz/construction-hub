"use client";

import { getProjects, getTasks, getMaterials, getAlerts } from "@/lib/db";
import { formatCurrency, statusLabel } from "@/lib/data";
import type { Project, Task, Material, Alert } from "@/lib/types";
import { useState, useEffect } from "react";
import KpiCard from "@/components/KpiCard";

type Severity = "critical" | "warning" | "info";
interface Finding {
  severity: Severity;
  category: string;
  message: string;
  ref: string;
}

const severityStyle: Record<Severity, string> = {
  critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
};

// shortcut: fixed as-of date keeps the page static; upgrade to a server API route when data goes live
const TODAY = "2025-11-28";

export default function AuditPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([getProjects(), getTasks(), getMaterials(), getAlerts()]).then(
      ([p, t, m, a]) => {
        setProjects(p);
        setTasks(t);
        setMaterials(m);
        setAlerts(a);
        setLoaded(true);
      }
    );
  }, []);

  if (!loaded) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Loading audit report…</p>;
  }

  const today = TODAY;
  const findings: Finding[] = [];

  // Budget checks
  for (const p of projects) {
    const ratio = p.budget > 0 ? p.spent / p.budget : 0;
    if (p.status === "active") {
      if (ratio > 0.95) {
        findings.push({ severity: "critical", category: "Budget", message: `${p.name}: ${Math.round(ratio * 100)}% of budget consumed at ${p.progress}% progress`, ref: p.id });
      } else if (ratio > 0.8) {
        findings.push({ severity: "warning", category: "Budget", message: `${p.name}: ${Math.round(ratio * 100)}% of budget consumed at ${p.progress}% progress`, ref: p.id });
      }
    }
  }

  // Inventory checks
  for (const m of materials) {
    if (m.quantity === 0) {
      findings.push({ severity: "critical", category: "Inventory", message: `${m.name}: out of stock (required min ${m.min_stock} ${m.unit})`, ref: m.id });
    } else if (m.quantity < m.min_stock) {
      findings.push({ severity: "warning", category: "Inventory", message: `${m.name}: below minimum stock (${m.quantity}/${m.min_stock} ${m.unit})`, ref: m.id });
    }
  }

  // Schedule checks
  for (const t of tasks) {
    if (t.due_date < today && t.status !== "done") {
      findings.push({
        severity: t.priority === "urgent" ? "critical" : "warning",
        category: "Schedule",
        message: `${t.title} overdue since ${t.due_date} (${statusLabel(t.status)}, priority ${t.priority})`,
        ref: t.id,
      });
    } else if (t.assignee === "" && t.priority === "urgent") {
      findings.push({ severity: "warning", category: "Staffing", message: `Urgent task "${t.title}" has no assignee`, ref: t.id });
    }
  }

  // Unread alerts
  for (const a of alerts.filter((a) => !a.read)) {
    findings.push({ severity: a.type === "danger" ? "critical" : "warning", category: "Alerts", message: a.message.replace(/^[^a-zA-Z0-9]+/, ""), ref: a.id });
  }

  const critical = findings.filter((f) => f.severity === "critical").length;
  const warning = findings.filter((f) => f.severity === "warning").length;
  const riskScore = Math.max(0, 100 - critical * 15 - warning * 5);
  const riskGrade = riskScore >= 85 ? "Low" : riskScore >= 70 ? "Moderate" : riskScore >= 50 ? "High" : "Critical";
  const order: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };
  const sorted = [...findings].sort((a, b) => order[a.severity] - order[b.severity]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Report</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Generated {new Date(TODAY).toLocaleDateString("en-US")}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Risk Score" value={`${riskScore} / 100`} sub={`Grade: ${riskGrade}`} variant={riskScore >= 70 ? "amber" : "navy"} />
        <KpiCard label="Critical Findings" value={String(critical)} sub="Immediate action required" variant="white" />
        <KpiCard label="Warnings" value={String(warning)} sub="Monitor and address" variant="amber" />
        <KpiCard label="Controls Checked" value="4" sub="Budget · Inventory · Schedule · Alerts" variant="navy" />
      </div>

      {/* Findings */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Findings ({findings.length})</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Severity</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Category</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Finding</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {sorted.map((f, i) => (
              <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                <td className="px-5 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${severityStyle[f.severity]}`}>
                    {f.severity}
                  </span>
                </td>
                <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{f.category}</td>
                <td className="px-5 py-3 text-gray-900 dark:text-white">{f.message}</td>
                <td className="px-5 py-3 font-mono text-xs text-gray-400">{f.ref}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Per-project budget vs progress */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Project Controls</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Project</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Progress</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Budget Used</th>
              <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {projects.map((p) => {
              const ratio = p.budget > 0 ? p.spent / p.budget : 0;
              const ok = p.status === "completed" || ratio <= 0.8;
              return (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-900 dark:text-white">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.id} · {p.manager}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{statusLabel(p.status)}</td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{p.progress}%</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.min(ratio * 100, 100)}%`, background: ratio > 0.95 ? "#ef4444" : ratio > 0.8 ? "#f59e0b" : "#10b981" }} />
                      </div>
                      <span className="text-xs text-gray-500">{Math.round(ratio * 100)}% · {formatCurrency(p.spent)}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${ok ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}`}>
                      {ok ? "Pass" : "Over limit"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
