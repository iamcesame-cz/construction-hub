import { Project } from "@/lib/types";
import { formatCurrency, statusLabel } from "@/lib/data";

const statusStyles: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  paused: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  completed: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

export default function ProjectCard({ project }: { project: Project }) {
  const budgetRatio = project.budget > 0 ? project.spent / project.budget : 0;
  const barColor =
    project.progress >= 80 ? "#10b981" : project.progress >= 50 ? "#3b9de0" : "#f59e0b";

  return (
    <div
      className="card-lift bg-white/95 dark:bg-gray-900 border border-slate-200/80 dark:border-gray-800 rounded-2xl p-4"
      title={`${project.name} — ${statusLabel(project.status)} · ${project.manager}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-gray-400 font-mono">{project.id}</p>
          <h3 className="font-semibold text-gray-900 dark:text-white">{project.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">📍 {project.address}</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyles[project.status] ?? statusStyles.completed}`}>
          {statusLabel(project.status)}
        </span>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{project.description}</p>
      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span>Progress</span>
          <span className="font-semibold text-gray-700 dark:text-gray-300 tabular-nums">{project.progress}%</span>
        </div>
        <div className="h-2 bg-slate-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <div
            className="bar-anim h-full rounded-full"
            style={{ width: `${project.progress}%`, background: barColor }}
          />
        </div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">Budget: <span className="font-semibold text-gray-700 dark:text-gray-300 tabular-nums">{formatCurrency(project.budget)}</span></span>
      </div>
      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between text-xs">
        <span className="text-gray-500">Spent:</span>
        <span className={`font-medium tabular-nums ${budgetRatio > 0.9 ? "text-red-600" : budgetRatio > 0.7 ? "text-amber-600" : "text-emerald-600"}`}>
          {formatCurrency(project.spent)}
        </span>
      </div>
      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-gray-800 text-xs text-gray-500 flex justify-between">
        <span>👤 {project.manager}</span>
        <span>📅 Until {project.end_date}</span>
      </div>
    </div>
  );
}
