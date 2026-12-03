import { Project } from "@/lib/types";
import { formatCurrency, statusLabel } from "@/lib/data";

export default function ProjectCard({ project }: { project: Project }) {
  const budgetRatio = project.budget > 0 ? project.spent / project.budget : 0;
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-gray-400">{project.id}</p>
          <h3 className="font-semibold text-gray-900 dark:text-white">{project.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">📍 {project.address}</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
          project.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
          project.status === 'paused' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
          'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
        }`}>
          {statusLabel(project.status)}
        </span>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{project.description}</p>
      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Progress</span>
          <span className="font-semibold">{project.progress}%</span>
        </div>
        <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width: `${project.progress}%`, background: project.progress >= 80 ? '#10b981' : project.progress >= 50 ? '#3b82f6' : '#f59e0b' }} />
        </div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">Budget: <span className="font-semibold text-gray-700 dark:text-gray-300">{formatCurrency(project.budget)}</span></span>
      </div>
      <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
        <span className="text-gray-500">Spent:</span>
        <span className={`font-medium ${budgetRatio > 0.9 ? 'text-red-600' : budgetRatio > 0.7 ? 'text-amber-600' : 'text-green-600'}`}>
          {formatCurrency(project.spent)}
        </span>
      </div>
      <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 flex justify-between">
        <span>👤 {project.manager}</span>
        <span>📅 Until {project.end_date}</span>
      </div>
    </div>
  );
}
