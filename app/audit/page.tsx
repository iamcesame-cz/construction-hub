"use client";

import { getProjects, getTasks, getMaterials, getAlerts } from "@/lib/db";
import { formatCurrency, statusLabel } from "@/lib/data";
import type { Project, Task, Material, Alert } from "@/lib/types";
import { useState, useEffect } from "react";
import KpiCard from "@/components/KpiCard";

type Severity = "critical" | "warning" | "positive" | "info";
type FindingStatus = "in_audit" | "in_complete_2" | "in_complete_3" | "certified";
interface Finding {
  id: string;
  severity: Severity;
  category: string;
  message: string;
  ref: string;
  evidence: string;
  recommendation: string;
  status: FindingStatus;
}

const severityStyle: Record<Severity, string> = {
  critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  positive: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
};

const STATUS_CHOICES: Record<FindingStatus, string> = {
  in_audit: "In Audit",
  in_complete_2: "In Complete (2nd review)",
  in_complete_3: "In Complete (3rd review)",
  certified: "Certified",
};

const STATUS_COLORS: Record<FindingStatus, string> = {
  in_audit: "#3b9de0",
  in_complete_2: "#f59e0b",
  in_complete_3: "#8b5cf6",
  certified: "#10b981",
};

// shortcut: fixed as-of date keeps the page static; upgrade to a server API route when data goes live
const TODAY = "2025-11-28";

const STATUS_ORDER: FindingStatus[] = ["in_audit", "in_complete_2", "in_complete_3", "certified"];

function StatusPie({ counts, size = 132, stroke = 16 }: { counts: Record<FindingStatus, number>; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const total = STATUS_ORDER.reduce((s, k) => s + (counts[k] ?? 0), 0);
  let acc = 0;
  const segments = STATUS_ORDER.map((k) => {
    const n = counts[k] ?? 0;
    const frac = total ? n / total : 0;
    const seg = { key: k, color: STATUS_COLORS[k], dash: `${circ * frac} ${circ}`, offset: -circ * acc };
    acc += frac;
    return seg;
  });
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
        {segments.map((s) =>
          s.dash !== "0" ? (
            <circle
              key={s.key}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={stroke}
              strokeDasharray={s.dash}
              strokeDashoffset={s.offset}
            />
          ) : null
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-gray-900">{total}</span>
        <span className="text-[10px] uppercase tracking-wide text-gray-400">total</span>
      </div>
    </div>
  );
}

function Donut({ value, size = 132, stroke = 16 }: { value: number; size?: number; stroke?: number }) {
  const clamped = Math.min(Math.max(value, 0), 100);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - clamped / 100);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#00004d"
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-gray-900">{Math.round(clamped)}%</span>
        <span className="text-[10px] uppercase tracking-wide text-gray-400">avg progress</span>
      </div>
    </div>
  );
}

export default function AuditPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, FindingStatus>>({});
  const [observations, setObservations] = useState<Finding[]>([]);
  const [obsMsg, setObsMsg] = useState("");
  const [obsEvidence, setObsEvidence] = useState("");
  const [obsRec, setObsRec] = useState("");
  const [obsSeverity, setObsSeverity] = useState<Severity>("info");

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
        findings.push({ id: `f-${p.id}-budget`, severity: "critical", category: "Budget", message: `${p.name}: ${Math.round(ratio * 100)}% of budget consumed at ${p.progress}% progress`, ref: p.id, evidence: `${formatCurrency(p.spent)} of ${formatCurrency(p.budget)} spent (${Math.round(ratio * 100)}%) at ${p.progress}% completion`, recommendation: "Re-baseline the budget and review the cost drivers before the next payment.", status: "in_audit" });
      } else if (ratio > 0.8) {
        findings.push({ id: `f-${p.id}-budget`, severity: "warning", category: "Budget", message: `${p.name}: ${Math.round(ratio * 100)}% of budget consumed at ${p.progress}% progress`, ref: p.id, evidence: `${formatCurrency(p.spent)} of ${formatCurrency(p.budget)} spent (${Math.round(ratio * 100)}%) at ${p.progress}% completion`, recommendation: "Tighten cost tracking; spend is running close to the progress rate.", status: "in_audit" });
      } else if (ratio <= 0.7 && p.progress > 0) {
        findings.push({ id: `f-${p.id}-budget`, severity: "positive", category: "Budget", message: `${p.name}: on budget — ${Math.round(ratio * 100)}% consumed at ${p.progress}% progress`, ref: p.id, evidence: `${formatCurrency(p.spent)} of ${formatCurrency(p.budget)} spent (${Math.round(ratio * 100)}%) at ${p.progress}% completion`, recommendation: "No action — continue at the current pace.", status: "in_audit" });
      }
    }
    if (p.status === "completed") {
      findings.push({ id: `f-${p.id}-done`, severity: "positive", category: "Delivery", message: `${p.name} completed — ${formatCurrency(p.spent)} of ${formatCurrency(p.budget)}`, ref: p.id, evidence: `Status is Completed at 100% progress; final spend ${formatCurrency(p.spent)} vs ${formatCurrency(p.budget)} budget`, recommendation: "Close out: confirm final invoice and file the as-built records.", status: "in_audit" });
    }
  }

  // Inventory checks
  for (const m of materials) {
    if (m.quantity === 0) {
      findings.push({ id: `f-${m.id}-stock`, severity: "critical", category: "Inventory", message: `${m.name}: out of stock (required min ${m.min_stock} ${m.unit})`, ref: m.id, evidence: `On hand 0 ${m.unit} vs minimum ${m.min_stock} ${m.unit} (${m.warehouse})`, recommendation: "Expedite a restock order from " + (m.supplier || "a supplier") + " now.", status: "in_audit" });
    } else if (m.quantity < m.min_stock) {
      findings.push({ id: `f-${m.id}-stock`, severity: "warning", category: "Inventory", message: `${m.name}: below minimum stock (${m.quantity}/${m.min_stock} ${m.unit})`, ref: m.id, evidence: `On hand ${m.quantity} ${m.unit} vs minimum ${m.min_stock} ${m.unit} (${m.warehouse})`, recommendation: "Reorder to restore the buffer before it reaches zero.", status: "in_audit" });
    } else if (m.quantity >= m.min_stock * 1.5) {
      findings.push({ id: `f-${m.id}-stock`, severity: "positive", category: "Inventory", message: `${m.name}: stock healthy (${m.quantity}/${m.min_stock} ${m.unit})`, ref: m.id, evidence: `On hand ${m.quantity} ${m.unit}, ${Math.round((m.quantity / m.min_stock) * 100)}% of the ${m.min_stock} ${m.unit} minimum`, recommendation: "No restock needed.", status: "in_audit" });
    }
  }

  // Schedule checks
  for (const t of tasks) {
    if (t.due_date < today && t.status !== "done") {
      findings.push({ id: `f-${t.id}-due`, severity: t.priority === "urgent" ? "critical" : "warning", category: "Schedule", message: `${t.title} overdue since ${t.due_date} (${statusLabel(t.status)}, priority ${t.priority})`, ref: t.id, evidence: `Due ${t.due_date}, now ${statusLabel(t.status)}, priority ${t.priority}${t.assignee ? `, assigned to ${t.assignee}` : ", unassigned"}`, recommendation: "Re-prioritize the task or extend the due date and reassign if unowned.", status: "in_audit" });
    } else if (t.assignee === "" && t.priority === "urgent") {
      findings.push({ id: `f-${t.id}-assign`, severity: "warning", category: "Staffing", message: `Urgent task "${t.title}" has no assignee`, ref: t.id, evidence: `Priority ${t.priority}, due ${t.due_date}, but the assignee field is empty`, recommendation: "Assign a responsible worker before the due date.", status: "in_audit" });
    }
  }

  // Unread alerts
  for (const a of alerts.filter((a) => !a.read)) {
    findings.push({ id: `f-${a.id}-alert`, severity: a.type === "danger" ? "critical" : "warning", category: "Alerts", message: a.message.replace(/^[^a-zA-Z0-9]+/, ""), ref: a.id, evidence: a.message + (a.project_id ? ` (project ${a.project_id})` : ""), recommendation: "Review the alert and log the corrective action.", status: "in_audit" });
  }

  const all = [...findings, ...observations];
  const statusOf = (f: Finding): FindingStatus => statuses[f.id] ?? f.status;
  const order: Record<Severity, number> = { critical: 0, warning: 1, positive: 2, info: 3 };
  const sorted = [...all].sort((a, b) => order[a.severity] - order[b.severity]);

  const statusCounts = STATUS_ORDER.reduce(
    (acc, k) => ({ ...acc, [k]: all.filter((f) => statusOf(f) === k).length }),
    {} as Record<FindingStatus, number>
  );
  const count = (s: Severity) => all.filter((f) => f.severity === s).length;
  const critical = count("critical");
  const warning = count("warning");
  const positive = count("positive");
  const riskScore = Math.max(0, 100 - critical * 15 - warning * 5 + positive * 2);
  const riskGrade = riskScore >= 85 ? "Low" : riskScore >= 70 ? "Moderate" : riskScore >= 50 ? "High" : "Critical";

  const activeProjects = projects.filter((p) => p.status === "active");
  const avgProgress = activeProjects.length
    ? Math.round(activeProjects.reduce((s, p) => s + p.progress, 0) / activeProjects.length)
    : 0;

  function addObservation(e: React.FormEvent) {
    e.preventDefault();
    if (!obsMsg.trim()) return;
    setObservations((o) => [
      ...o,
      { id: `obs-${Date.now()}`, severity: obsSeverity, category: "Observation", message: obsMsg.trim(), ref: "manual", evidence: obsEvidence.trim() || "—", recommendation: obsRec.trim() || "—", status: "in_audit" },
    ]);
    setObsMsg("");
    setObsEvidence("");
    setObsRec("");
    setObsSeverity("info");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-extrabold bg-gradient-to-r from-[#0b1f3a] via-[#1d4f8b] to-[#3b9de0] bg-clip-text text-transparent animate-fade-in-up">
          Audit Report
        </h1>
        <p className="text-sm font-medium text-gray-500 animate-fade-in">
          Generated {new Date(TODAY).toLocaleDateString("en-US")}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Risk Score" value={`${riskScore} / 100`} sub={`Grade: ${riskGrade}`} variant={riskScore >= 70 ? "amber" : "navy"} />
        <KpiCard label="Critical Findings" value={String(critical)} sub="Immediate action required" variant="white" />
        <KpiCard label="Warnings" value={String(warning)} sub="Monitor and address" variant="amber" />
        <KpiCard label="Positive" value={String(positive)} sub="Controls holding well" variant="white" />
        <KpiCard label="Controls Checked" value="4" sub="Budget · Inventory · Schedule · Alerts" variant="navy" />
      </div>

      {/* Progress donut + risk distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 flex items-center gap-5">
          <Donut value={avgProgress} />
          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <p className="font-semibold text-gray-900 dark:text-white">Progress</p>
            <p>{activeProjects.length} active project{activeProjects.length === 1 ? "" : "s"} averaging {avgProgress}% completion across the portfolio.</p>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-5">
          <StatusPie counts={statusCounts} />
          <div className="text-sm text-gray-600 space-y-2">
            <p className="font-semibold text-gray-900">Status distribution</p>
            {STATUS_ORDER.map((k) => (
              <div key={k} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: STATUS_COLORS[k] }} />
                <span className="flex-1">{STATUS_CHOICES[k]}</span>
                <span className="font-semibold text-gray-900">{statusCounts[k] ?? 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Findings */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Findings ({all.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Severity</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Category</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Finding</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600 dark:text-gray-400">Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {sorted.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${severityStyle[f.severity]}`}>
                      {f.severity}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{f.category}</td>
                  <td className="px-5 py-3 text-gray-900 dark:text-white min-w-[220px]">{f.message}</td>
                  <td className="px-5 py-3">
                    <select
                      value={statusOf(f)}
                      onChange={(e) => setStatuses((s) => ({ ...s, [f.id]: e.target.value as FindingStatus }))}
                      title="Set the review stage of this finding"
                      className="px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-[#3b9de0]"
                    >
                      {Object.entries(STATUS_CHOICES).map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-gray-400">{f.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evidence & recommendations */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Evidence & Recommendations</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Supporting data and suggested action for each finding and observation.</p>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {all.length === 0 ? (
            <p className="px-5 py-6 text-sm text-gray-500 dark:text-gray-400">No findings yet. Add an observation below.</p>
          ) : (
            sorted.map((f) => (
              <div key={f.id} className="px-5 py-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${severityStyle[f.severity]}`}>{f.severity}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{f.message}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="font-semibold uppercase tracking-wide text-gray-400 mb-0.5">Evidence</p>
                    <p className="text-gray-600 dark:text-gray-300">{f.evidence}</p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-wide text-gray-400 mb-0.5">Recommendation</p>
                    <p className="text-gray-600 dark:text-gray-300">{f.recommendation}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add observation */}
        <form onSubmit={addObservation} className="px-5 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40">
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Add observation</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <select value={obsSeverity} onChange={(e) => setObsSeverity(e.target.value as Severity)}
              title="Severity of this observation — use Positive for controls that are holding well"
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#3b9de0]">
              {(["info", "warning", "critical", "positive"] as Severity[]).map((s) => (
                <option key={s} value={s} className="capitalize">{s === "positive" ? "Positive" : s}</option>
              ))}
            </select>
            <input value={obsMsg} onChange={(e) => setObsMsg(e.target.value)} placeholder="Finding / observation" required
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#3b9de0] md:col-span-1" />
            <input value={obsEvidence} onChange={(e) => setObsEvidence(e.target.value)} placeholder="Evidence (optional)"
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#9696e9]" />
            <input value={obsRec} onChange={(e) => setObsRec(e.target.value)} placeholder="Recommendation (optional)"
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#9696e9]" />
          </div>
          <button type="submit" title="Add the observation to the report"
            className="mt-3 px-4 py-2 rounded-lg bg-gradient-to-r from-[#0b1f3a] to-[#1d4f8b] text-white text-sm font-medium card-lift">
            Add to report
          </button>
        </form>
      </div>

      {/* Per-project budget vs progress */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Project Controls</h2>
        </div>
        <div className="overflow-x-auto">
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
    </div>
  );
}
