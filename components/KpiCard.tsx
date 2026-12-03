"use client";

export type KpiVariant = "white" | "navy" | "amber" | "rose";

export default function KpiCard({
  label,
  value,
  sub,
  variant = "white",
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  variant?: KpiVariant;
  icon?: React.ReactNode;
}) {
  const base = "relative rounded-xl border p-5";
  const styles: Record<KpiVariant, string> = {
    white: "bg-white border-[#e2e8f0] text-[#0f172a]",
    navy: "bg-[#00004d] border-[#00004d] text-white",
    amber: "bg-amber-600 border-amber-700 text-white",
    rose: "bg-rose-600 border-rose-700 text-white",
  };

  const labelColor: Record<KpiVariant, string> = {
    white: "text-slate-500",
    navy: "text-slate-400",
    amber: "text-amber-100",
    rose: "text-rose-100",
  };

  const subColor: Record<KpiVariant, string> = {
    white: "text-slate-500",
    navy: "text-slate-400",
    amber: "text-amber-100",
    rose: "text-rose-100",
  };

  return (
    <div className={`${base} ${styles[variant]}`}>
      {icon && (
        <div className="absolute top-4 right-4 opacity-40">
          {icon}
        </div>
      )}
      <p className={`text-[10px] font-semibold uppercase tracking-[0.12em] mb-2 ${labelColor[variant]}`}>
        {label}
      </p>
      <p className="text-[28px] font-bold tracking-tight mb-1">{value}</p>
      <p className={`text-[11px] ${subColor[variant]}`}>{sub}</p>
    </div>
  );
}