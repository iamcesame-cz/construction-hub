"use client";
import { getProjects, getTasks, getWorkers, getMaterials, getFinances, getAlerts } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/data";
import type { Project, FinancialEntry, Material, Alert, Task } from "@/lib/types";
import KpiCard from "@/components/KpiCard";
import ProjectCard from "@/components/ProjectCard";
import FanGauge from "@/components/FanGauge";
import CashFlowChart from "@/components/CashFlowChart";
import { useState, useEffect } from "react";

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [finances, setFinances] = useState<FinancialEntry[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loaded, setLoaded] = useState(false);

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
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="shimmer h-[104px] rounded-xl border border-slate-200/60" />
          ))}
        </div>
        <div className="shimmer h-64 rounded-2xl border border-slate-200/60" />
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center animate-pulse-soft">
          Loading dashboard…
        </p>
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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI Cards */}
      <div className="stagger grid grid-cols-2 lg:grid-cols-4 gap-4">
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

      <div className="stagger grid grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Visualization Row: Cash flow + Fan Gauge */}
      <div className="stagger grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <CashFlowChart months={cashFlowMonths} />
        </div>
        <FanGauge value={avgProgress} target={100} label="Portfolio Completion" sub="All projects" />
      </div>

      {/* Rows */}
      <div className="stagger grid grid-cols-1 xl:grid-cols-3 gap-6" style={{ animationDelay: "0.15s" }}>
        {/* Projects */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Projects
            </h2>
            <a
              href="/projects"
              title="View all projects"
              className="text-sm font-medium text-[#3b9de0] hover:text-[#0b1f3a] hover:translate-x-0.5 transition-all inline-block"
            >
              All →
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeProjects.slice(0, 4).map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </div>

        {/* Alerts & Stock */}
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Notifications
            </h2>
            <div className="glass rounded-2xl p-3 space-y-2">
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
                  <p
                    className={`text-sm ${a.read ? "opacity-70" : ""}`}
                  >
                    {a.message}
                  </p>
                  {a.project_id && (
                    <span className="text-xs opacity-60 mt-1 block">
                      Project: {a.project_id}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Low Stock
            </h2>
            <div className="glass rounded-2xl p-3 space-y-2">
              {lowStock.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between px-4 py-2.5 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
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
      </div>

      {/* Finance & Tasks */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recent Transactions
          </h2>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl divide-y divide-gray-100 dark:divide-gray-800">
            <div className="glass rounded-2xl divide-y divide-slate-200/60">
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
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {fn.description}
                  </p>
                  <p className="text-xs text-gray-500">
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
                  <p className="text-xs text-gray-400">
                    {formatDate(fn.date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Upcoming Tasks
          </h2>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl divide-y divide-gray-100 dark:divide-gray-800">
            <div className="glass rounded-2xl divide-y divide-slate-200/60">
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
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {t.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t.project_id} · {t.assignee || "Unassigned"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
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
    </div>
  );
}
