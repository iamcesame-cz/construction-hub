export default function StatCard({
  label,
  value,
  trend,
  description,
}: {
  label: string;
  value: string;
  trend?: string;
  description?: string;
}) {
  return (
    <div
      title={description ?? label}
      className="card-lift bg-white/95 dark:bg-gray-900 border border-slate-200/80 dark:border-gray-800 rounded-2xl p-5"
    >
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1 tabular-nums">{value}</p>
      {trend && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">{trend}</p>}
    </div>
  );
}
