"use client";
import { getProjects, getTasks, getWorkers, getMaterials, getFinances, getAlerts } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/data";
import type { Project, FinancialEntry, Material, Alert, Task } from "@/lib/types";
import KpiCard from "@/components/KpiCard";
import ProjectCard from "@/components/ProjectCard";
import FanGauge from "@/components/FanGauge";
import CashFlowChart from "@/components/CashFlowChart";
import AddRecordForm, { type FieldDef } from "@/components/AddRecordForm";
import { useState, useEffect } from "react";

const projectFields: FieldDef[] = [
  { name: "name", label: "Name", required: true },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: { active: "Active", paused: "Paused", completed: "Completed", cancelled: "Cancelled" },
  },
  { name: "manager", label: "Manager" },
  { name: "budget", label: "Budget", type: "number" },
  { name: "end_date", label: "End Date", type: "date" },
];

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [finances, setFinances] = useState<FinancialEntry[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [openProject, setOpenProject] = useState(false);

  useEffect(() => {
    Promise.all([
      getProjects(),
      getTasks(),
      getWorkers(),
      getMaterials(),
      getFinances(),
      getAlerts(),
    ]).then(([p, t, w, m, f, a]) => {
      setProjects(p);
      setTasks(t);
      setWorkers(w);
      setMaterials(m);
      setFinances(f);
      setAlerts(a);
      setLoaded(true);
    });
  }, []);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-indigo-50 to-slate-100 min-h-screen">
        <div className="p-4 lg:p-8 text-center animate-in fade-in-up">
          <div className="inline-flex items-center rounded-full bg-indigo-100/30 border border-indigo-200/30 after:content-[''] after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-6 after:h-6 after:rounded-full after:bg-indigo-600 animate-pulse-soft"></div>
          <h1 className="mt-6 text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">Construction Control Hub</h1>
          <p className="mt-2 text-sm text-slate-500">Project management dashboard</p>
        </div>
      </div>
    );
  }

  const activeProjects = projects.filter((p) => p.status === "active");
  const urgentTasks = tasks.filter((t) => t.priority === "urgent");
  const lowStock = materials.filter((m) => m.quantity <= m.min_stock);
  const unreadAlerts = alerts.filter((a) => !a.read);
  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const totalSpent = projects.reduce((s, p) => s + p.spent, 0);
  const avgProgress = activeProjects.length
    ? Math.round(
        activeProjects.reduce((s, p) => s + p.progress, 0) / activeProjects.length
      )
    : 0;

  const recentFinance = [...finances]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const recentTasks = [...tasks]
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, 5);

  const cashFlowMonths = (() => {
    const map: Record<string, { income: number; expense: number }> = {};
    for (const f of finances) {
      const key = f.date.slice(0, 7);
      if (!map[key]) map[key] = { income: 0, expense: 0 };
      if (f.type === "income") map[key].income += f.amount;
      else map[key].expense += f.amount;
    }
    const keys = Object.keys(map).sort();
    if (keys.length === 0) {
      return ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((m) => ({
        label: m,
        income: 0,
        expense: 0,
      }));
    }
    return keys.slice(-6).map((k) => {
      const [, m] = k.split("-");
      const name = new Date(2000, Number(m) - 1, 1).toLocaleString("en-US", { month: "short" });
      return { label: name, income: map[k].income, expense: map[k].expense };
    });
  })();

  const priorityColors = {
    urgent: "from-red-500 to-red-400",
    high: "from-amber-500 to-amber-400",
    medium: "from-amber-400 to-amber-300",
    low: "from-slate-400 to-slate-300",
  };

  const severityLabels = {
    urgent: "Urgent",
    high: "High",
    medium: "Medium",
    low: "Low",
  };

  return (
    <main className="min-h-screen bg-gray-50 antialiased">
      {/* Header */}
      <header className="border-b border-slate-200/60 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 21h7v7H1m10-11l2-2m0 2l-2-2m2 2l2 2m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900">Construction Control Hub</h1>
          </div>
          <nav className="hidden lg:flex items-center gap-6">
            <a
              href="/projects"
              className="text-slate-600 hover:text-slate-900 transition-colors text-sm font-medium"
            >
              Projects
            </a>
            <a
              href="/tasks"
              className="text-slate-600 hover:text-slate-900 transition-colors text-sm font-medium"
            >
              Tasks
            </a>
            <a
              href="/workers"
              className="text-slate-600 hover:text-slate-900 transition-colors text-sm font-medium"
            >
              Workers
            </a>
          </nav>
          <button
            onClick={() => setOpenProject(true)}
            className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
            aria-label="Add new project"
          >
            New Project
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-[1600px] mx-auto p-4 lg:p-8">
        {/* KPI Cards */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-slate-600 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 21h7v7H1m10-11l2-2m0 2l-2-2m2 2l2 2m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Key Metrics
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger">
            <KpiCard
              label="Active Projects"
              value={String(activeProjects.length)}
              sub={`of ${projects.length}`}
              variant="white"
              description="Projects currently in progress"
            />
            <KpiCard
              label="Total Budget"
              value={formatCurrency(totalBudget)}
              sub={`Spent: ${formatCurrency(totalSpent)}`}
              variant="amber"
              description="Aggregate budget and spend across projects"
            />
            <KpiCard
              label="Tasks"
              value={String(tasks.filter((t) => t.status !== "done").length)}
              sub="Awaiting completion"
              variant="navy"
              description="Open tasks not yet marked done"
            />
            <KpiCard
              label="Workers On Site"
              value={String(workers.length)}
              sub="In system"
              variant="rose"
              description="Crew members registered in the system"
            />
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-lg font-semibold text-slate-600 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 21h7v7H1m10-11l2-2m0 2l-2-2m2 2l2 2m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Recent Activity
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger">
            <KpiCard
              label="Notifications"
              value={String(alerts.filter((a) => !a.read).length)}
              sub="Require attention"
              variant="rose"
              description="Unread alerts needing a response"
            />
            <KpiCard
              label="Low Stock"
              value={String(lowStock.length)}
              sub="Materials running low"
              variant="amber"
              description="Materials at or below minimum stock"
            />
            <KpiCard
              label="Avg Progress"
              value={`${avgProgress}%`}
              sub="Active projects"
              variant="navy"
              description="Mean completion across active projects"
            />
            <KpiCard
              label="Urgent Tasks"
              value={String(urgentTasks.length)}
              sub="Priority: urgent"
              variant="white"
              description="Tasks flagged urgent and not yet done"
            />
          </div>
        </section>

        {/* Visualization Row: Cash flow + Fan Gauge */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-slate-600 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 21h7v7H1m10-11l2-2m0 2l-2-2m2 2l2 2m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Visualizations
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <CashFlowChart months={cashFlowMonths} />
            </div>
            <FanGauge value={avgProgress} target={100} label="Portfolio Completion" sub="All projects" />
          </div>
        </section>

        {/* Project cards row */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-slate-600 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 21h7v7H1m10-11l2-2m0 2l-2-2m2 2l2 2m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Projects
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {activeProjects.slice(0, 6).map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>

        {/* Alerts & Stock */}
        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-600 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 21h7v7H1m10-11l2-2m0 2l-2-2m2 2l2 2m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Notifications
              </h2>
              <div className="glass rounded-2xl p-6 space-y-4">
                {alerts.map((a) => (
                  <div
                    key={a.id}
                    className={`px-4 py-3 rounded-xl border ${
                      a.type === "danger"
                        ? "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                        : a.type === "warning"
                        ? "bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800"
                        : a.type === "success"
                        ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                        : "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <p
                        className={`text-sm font-medium text-slate-900 dark:text-white ${
                          a.read ? "opacity-70" : ""
                        }`}
                      >
                        {a.message}
                      </p>
                      {a.project_id && (
                        <span className="text-xs opacity-60 mt-1 block">
                          Project: {a.project_id}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-600 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 21h7v7H1m10-11l2-2m0 2l-2-2m2 2l2 2m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Low Stock
              </h2>
              <div className="glass rounded-2xl p-6 space-y-4">
                {lowStock.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between px-4 py-2.5 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {m.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Warehouse: {m.warehouse}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                        {m.quantity} {m.unit}
                      </p>
                      <p className="text-xs text-gray-500">
                        Min: ≥{m.min_stock}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Finance & Tasks */}
        <section>
          <h2 className="text-lg font-semibold text-slate-600 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path className="stroke-2" strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 21h7v7H1m10-11l2-2m0 2l-2-2m2 2l2 2m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Finance & Tasks
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Transactions */}
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-3">Recent Transactions</h3>
              <div className="glass rounded-2xl divide-y divide-slate-200/60 p-4">
                {recentFinance.map((fn) => (
                  <div
                    key={fn.id}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        fn.type === "income"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                      }`}
                    >
                      {fn.type === "income" ? "+" : "−"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {fn.description}
                      </p>
                      <p className="text-xs text-slate-500">
                        {fn.category} · {fn.project_id}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-semibold ${
                          fn.type === "income"
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {fn.type === "income" ? "+" : "−"}
                        {formatCurrency(fn.amount)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDate(fn.date)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Tasks */}
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-3">Upcoming Tasks</h3>
              <div className="glass rounded-2xl divide-y divide-slate-200/60 p-4">
                {recentTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: "#fef3c7" }}
                    >
                      {t.status === "in_progress" ? "⏳" : "📋"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {t.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {t.project_id} · {t.assignee || "Unassigned"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {formatDate(t.due_date)}
                      </p>
                      <div
                        className="w-2 h-2 rounded-full mt-1 mx-auto"
                        style={{
                          background:
                            t.priority === "urgent"
                              ? "#ef4444"
                              : t.priority === "high"
                              ? "#f59e0b"
                              : "#9696e9",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Add Project form */}
        <section className="mb-8">
          <AddRecordForm
            title="New Project"
            idPrefix="PRJ"
            table="projects"
            fields={projectFields}
            defaults={{ status: "active" }}
            onAdded={() => setLoaded(false)}
          />
        </section>
      </div>
    </main>
  );
}
