"use client";

export type KpiVariant = "white" | "navy" | "amber" | "rose";

const styles: Record<KpiVariant, string> = {
  white:
    "bg-white/90 border-slate-200/80 text-slate-900 shadow-[0_1px_2px_rgba(11,31,58,0.06)] hover:border-slate-300",
  navy: "bg-gradient-to-br from-[#0b1f3a] to-[#122b4e] border-[#0b1f3a] text-white shadow-[0_10px_30px_-10px_rgba(11,31,58,0.55)] hover:shadow-[0_16px_36px_-10px_rgba(11,31,58,0.65)]",
  amber:
    "bg-gradient-to-br from-amber-500 to-amber-600 border-amber-700/50 text-white shadow-[0_10px_30px_-10px_rgba(217,119,6,0.5)]",
  rose: "bg-gradient-to-br from-rose-500 to-rose-600 border-rose-700/50 text-white shadow-[0_10px_30px_-10px_rgba(225,29,72,0.5)]",
};

const labelColor: Record<KpiVariant, string> = {
  white: "text-slate-500",
  navy: "text-sky-200/70",
  amber: "text-amber-100/90",
  rose: "text-rose-100/90",
};

const subColor: Record<KpiVariant, string> = {
  white: "text-slate-400",
  navy: "text-sky-100/60",
  amber: "text-amber-100/80",
  rose: "text-rose-100/80",
};

export default function KpiCard({
  label,
  value,
  sub,
  variant = "white",
  icon,
  description,
}: {
  label: string;
  value: string;
  sub: string;
  variant?: KpiVariant;
  icon?: React.ReactNode;
  description?: string;
}) {
  return (
    <div className={`card-lift relative rounded-xl border p-5 ${styles[variant]}`} title={description}>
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
