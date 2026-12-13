// Radial fan gauge — filled bars = ratio of value/target
export default function FanGauge({
  value,
  target,
  label,
  sub,
}: {
  value: number;
  target: number;
  label: string;
  sub?: string;
}) {
  const BARS = 24;
  const ratio = target > 0 ? Math.min(Math.max(value / target, 0), 1) : 0;
  const filled = Math.round(ratio * BARS);
  const cx = 100;
  const cy = 100;
  const rIn = 62;
  const rOut = 92;

  const bars = Array.from({ length: BARS }, (_, i) => {
    const deg = 180 + (i / (BARS - 1)) * 180;
    const rad = (deg * Math.PI) / 180;
    return {
      x1: cx + Math.cos(rad) * rIn,
      y1: cy + Math.sin(rad) * rIn,
      x2: cx + Math.cos(rad) * rOut,
      y2: cy + Math.sin(rad) * rOut,
      on: i < filled,
    };
  });

  return (
    <div
      className="card-lift relative rounded-2xl border border-slate-200/80 bg-white p-5 text-center"
      title="Portfolio completion as a radial gauge"
    >
      <svg viewBox="0 0 200 110" className="mx-auto w-full max-w-[220px]">
        {bars.map((b, i) => (
          <line
            key={i}
            x1={b.x1}
            y1={b.y1}
            x2={b.x2}
            y2={b.y2}
            stroke={b.on ? "#3b9de0" : "#e2e8f0"}
            strokeWidth={7}
            strokeLinecap="round"
            style={{ transition: "stroke 0.4s" }}
          />
        ))}
      </svg>
      <p className="text-3xl font-bold tracking-tight text-slate-900 -mt-2">
        {Math.round(ratio * 100)}%
      </p>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
