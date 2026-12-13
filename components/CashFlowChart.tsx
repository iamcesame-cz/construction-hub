import { formatCurrency } from "@/lib/data";

// Grouped bar chart: income vs expense per month
export default function CashFlowChart({
  months,
}: {
  months: { label: string; income: number; expense: number }[];
}) {
  const max = Math.max(
    1,
    ...months.flatMap((m) => [m.income, m.expense])
  );
  const H = 160;

  return (
    <div className="card-lift rounded-2xl border border-slate-200/80 bg-white p-5" title="Cash flow by month">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-slate-900">Cash flow</p>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#3b9de0]" /> Income
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#cbd5e1]" /> Expense
          </span>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2" style={{ height: H }}>
        {months.map((m) => (
          <div key={m.label} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex w-full items-end justify-center gap-1" style={{ height: H - 18 }}>
              <div
                className="w-4 rounded-t-md bg-[#3b9de0] transition-all duration-500"
                style={{ height: `${(m.income / max) * (H - 24)}px`, minHeight: 2 }}
                title={formatCurrency(m.income)}
              />
              <div
                className="w-4 rounded-t-md bg-[#cbd5e1] transition-all duration-500"
                style={{ height: `${(m.expense / max) * (H - 24)}px`, minHeight: 2 }}
                title={formatCurrency(m.expense)}
              />
            </div>
            <span className="text-[10px] font-medium text-slate-400">{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
