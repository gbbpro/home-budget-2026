/** Tiny server-rendered line chart for the net worth trend. A line, not a filled area: the axis doesn't start at zero. */
export default function Trend({ points }: { points: { date: string; value: number }[] }) {
  if (points.length < 2) return null;
  const W = 600, H = 120, P = 4;
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals), max = Math.max(...vals);
  const range = max - min || 1;
  const t0 = new Date(points[0].date).getTime();
  const span = new Date(points[points.length - 1].date).getTime() - t0 || 1;
  const line = points
    .map((p, i) => {
      const x = P + ((new Date(p.date).getTime() - t0) / span) * (W - 2 * P);
      const y = H - P - ((p.value - min) / range) * (H - 2 * P);
      return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return (
    <div className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full border-b border-rule" preserveAspectRatio="none" role="img" aria-label="Net worth over time">
        <path d={line} className="fill-none stroke-brand" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="small mt-1 flex justify-between text-muted">
        <span>{fmt(points[0].date)}</span><span>{fmt(points[points.length - 1].date)}</span>
      </div>
    </div>
  );
}
