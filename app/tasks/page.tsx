"use client";
import { getTasks, getProjects } from "@/lib/db";
import { formatCurrency, statusLabel, formatDate, priorityColor } from "@/lib/data";
import type { Task, Project } from "@/lib/types";
import KpiCard from "@/components/KpiCard";
import AddRecordForm from "@/components/AddRecordForm";
import { useState, useEffect } from "react";

const projectNames: Record<string, string> = {};

type FilterStatus = "all" | Task["status"];
type FilterPriority = "all" | Task["priority"];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [filterPriority, setFilterPriority] = useState<FilterPriority>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([getTasks(), getProjects()]).then(([t, p]) => {
      setTasks(t);
      setProjects(p);
      p.forEach((x: Project) => (projectNames[x.id] = x.name));
      setLoaded(true);
    });
  }, []);

  if (!loaded) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Loading tasks…</p>;
  }

  const filtered = tasks.filter((t) => {
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = {
    todo: tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    review: tasks.filter((t) => t.status === "review").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tasks</h1>

      <div className="max-w-2xl">
        <AddRecordForm
          title="New Task"
          idPrefix="TSK"
          table="tasks"
          fields={[
            { name: "project_id", label: "Project", type: "select", options: Object.fromEntries(projects.map((p) => [p.id, `${p.id} · ${p.name}`])), required: true },
            { name: "title", label: "Title", required: true },
            { name: "priority", label: "Priority", type: "select", options: { low: "Low", medium: "Medium", high: "High", urgent: "Urgent" } },
            { name: "status", label: "Status", type: "select", options: { todo: "Todo", in_progress: "In Progress", review: "Review", done: "Done" } },
            { name: "assignee", label: "Assignee" },
            { name: "due_date", label: "Due Date", type: "date" },
          ]}
          defaults={{ priority: "medium", status: "todo" }}
          onAdded={() => getTasks().then(setTasks)}
        />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        <KpiCard label="Todo" value={String(stats.todo)} sub="" variant="white" />
        <KpiCard label="In Progress" value={String(stats.in_progress)} sub="" variant="amber" />
        <KpiCard label="Review" value={String(stats.review)} sub="" variant="navy" />
        <KpiCard label="Done" value={String(stats.done)} sub="" variant="rose" />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#9696e9]"
        />
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value as FilterPriority)}
          className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#9696e9]"
        >
          <option value="all">All priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* Task list */}
      <div className="space-y-3">
        {filtered.map((t) => (
          <div
            key={t.id}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-4">
              <div
                className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                style={{ background: priorityColor(t.priority) }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-gray-400">{t.id}</p>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{t.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        t.status === "in_progress"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                          : t.status === "review"
                          ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                          : t.status === "done"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                      }`}
                    >
                      {statusLabel(t.status)}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{ background: priorityColor(t.priority) + "22", color: priorityColor(t.priority) }}
                    >
                      {t.priority}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  🏗️ {projectNames[t.project_id] ?? t.project_id} · 👤 {t.assignee || "Unassigned"}
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                  <span>📅 Due: {formatDate(t.due_date)}</span>
                  <span>📝 Created: {formatDate(t.created_at)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">No tasks match the selected filters</div>
        )}
      </div>
    </div>
  );
}
