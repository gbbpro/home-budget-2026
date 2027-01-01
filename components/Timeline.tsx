import type { ProjectForecast } from "@/lib/forecast";

export type Scale = { start: Date; span: number; step: number };

const monthsFrom = (start: Date, d: Date) =>
  (d.getFullYear() - start.getFullYear()) * 12 + d.getMonth() - start.getMonth() + (d.getDate() - 1) / 31;
const day = (iso: string) => new Date(iso + "T12:00:00");

/** One month axis shared by every row: from this month to the last date on show, 6 months at least, 4 years at most. */
export function timelineScale(items: ProjectForecast[], today: Date): Scale {
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const ends = items.flatMap((p) => [
    p.affordableBy ? monthsFrom(start, p.affordableBy) : 0,
    p.target_start ? monthsFrom(start, day(p.target_start)) : 0,
    p.target_end ? monthsFrom(start, day(p.target_end)) : 0,
  ]);
  const last = Math.min(48, Math.max(6, ...ends));
  const step = [1, 2, 3, 6, 12].find((s) => last / s <= 6) ?? 12;
  const lastTick = Math.floor((last + 0.5) / step) * step;
  const span = Math.max(last + 0.5, lastTick + 0.65 * step); // leaves room for the last label
  return { start, span, step };
}

const ticks = ({ span, step }: Scale) => Array.from({ length: Math.floor(span / step) + 1 }, (_, i) => i * step);
const left = (scale: Scale, months: number) => `${Math.min(100, Math.max(0, (months / scale.span) * 100))}%`;

export function TimelineAxis({ scale }: { scale: Scale }) {
  const all = ticks(scale);
  return (
    <div className="tl-axis" aria-hidden="true">
      {all.map((m, i) => {
        const d = new Date(scale.start.getFullYear(), scale.start.getMonth() + m, 1);
        return (
          <span key={m} className={i % 2 ? "tl-minor" : ""} style={{ left: left(scale, m) }}>
            {d.toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Target dates against the month the fund reaches the project. Projects are paid for one after another,
 * so each saving line starts where the one before it (`after`) ends. The row's text says the same in words.
 */
export function TimelineTrack({ project: p, after, scale }: { project: ProjectForecast; after?: ProjectForecast; scale: Scale }) {
  const from = p.target_start ?? p.target_end;
  const to = p.target_end ?? p.target_start;
  const a = from ? monthsFrom(scale.start, day(from)) : 0;
  const b = to ? monthsFrom(scale.start, day(to)) : 0;
  const reach = p.affordableBy ? monthsFrom(scale.start, p.affordableBy) : null;
  const saveFrom = after?.affordableBy ? monthsFrom(scale.start, after.affordableBy) : 0;
  return (
    <div className="tl-track" aria-hidden="true">
      {ticks(scale).map((m) => <span key={m} className="tl-grid" style={{ left: left(scale, m) }} />)}
      {from && b >= 0 && (
        <span className="tl-target" style={{ left: left(scale, a), right: `calc(100% - ${left(scale, Math.max(a, b))})` }} />
      )}
      {reach !== null && (
        <>
          <span className="tl-saving" style={{ left: left(scale, saveFrom), right: `calc(100% - ${left(scale, reach)})` }} />
          <span className={`tl-mark ${p.behindSchedule && !p.fundedNow ? "tl-mark-late" : ""}`} style={{ left: `max(6px, ${left(scale, reach)})` }} />
        </>
      )}
    </div>
  );
}

export function TimelineKey() {
  return (
    <div className="tl-key">
      <span><i className="tl-saving w-5" /> Saving for it</span>
      <span><i className="tl-mark" /> Fund covers it</span>
      <span><i className="tl-mark tl-mark-late" /> After the target start</span>
      <span><i className="tl-target w-5" /> Target dates</span>
    </div>
  );
}
