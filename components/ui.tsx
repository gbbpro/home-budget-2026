import type { ReactNode } from "react";

export function Mark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="shrink-0 text-brand">
      <path d="M2 12 12 3l10 9v9h-7v-7H9v7H2z" fill="currentColor" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="chevron">
      <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h1>{title}</h1>
      {subtitle && <p className={`mt-2 w-fit text-muted ${subtitle.includes("$") ? "amt" : ""}`}>{subtitle}</p>}
    </div>
  );
}

/** Page header with an "add" button that opens a form below it. Works without client JS. */
export function AddPanel({ action, open = false, children }: { action: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="mb-8 open:mb-8 sm:mb-0" open={open}>
      <summary className="w-fit rounded-card sm:absolute sm:right-0 sm:top-0"><span className="btn">{action}</span></summary>
      <div className="well mt-4 sm:mt-0">{children}</div>
    </details>
  );
}

/** A row of related figures, parted by hairlines. The first one leads. */
export function Figures({ children }: { children: ReactNode }) {
  return <dl className="mb-10 grid grid-cols-3 gap-x-4 gap-y-6 md:gap-x-6 md:auto-cols-[minmax(0,1fr)] md:grid-flow-col md:grid-cols-[minmax(0,1.6fr)]">{children}</dl>;
}

export function Figure({ label, value, hint, lead = false, bad = false }: { label: string; value: string; hint?: string; lead?: boolean; bad?: boolean }) {
  return (
    <div className={`flex flex-col border-t border-rule pt-3 ${lead ? "col-span-3 md:col-span-1" : ""}`}>
      <dt className="small flex-1 text-muted">{label}{hint && <span className={`block ${hint.includes("$") ? "amt" : ""}`}>{hint}</span>}</dt>
      <dd className={`w-fit ${lead ? "figure" : "num text-xl font-semibold"} ${bad ? "text-error" : ""}`}>{value}</dd>
    </div>
  );
}

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

/** What an amount field accepts: 1250, 1,250.00 or $1,250. The server checks it again. */
export const amountProps = {
  inputMode: "decimal",
  pattern: "\\s*-?\\$?\\s*(\\d[\\d,]*(\\.\\d*)?|\\.\\d+)\\s*",
  title: "A plain amount, such as 1,250.00",
  className: "input",
} as const;

/** A list row that opens to its edit form. Works without client JS. */
export function EditRow({ className, summary, children }: { className: string; summary: ReactNode; children: ReactNode }) {
  return (
    <details>
      <summary className={className}>
        {summary}
        <span><Chevron /><span className="sr-only">Edit</span></span>
      </summary>
      <div className="well relative mb-4">{children}</div>
    </details>
  );
}

/** A quiet text button that opens a form below it. Works without client JS. */
export function EditPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="mt-2">
      <summary className="-ml-2 w-fit rounded-card"><span className="btn-text gap-1">{label}<Chevron /></span></summary>
      <div className="well relative mt-2">{children}</div>
    </details>
  );
}

/** Holds a row's delete form; sits opposite the save button on wide screens. */
export const deleteFormClass = "mt-3 sm:absolute sm:bottom-7 sm:right-6 sm:mt-0";

export function Empty({ children }: { children: ReactNode }) {
  return <p className="border-t border-rule py-6 text-muted">{children}</p>;
}

export function Bar({ value, max, className = "bg-brand" }: { value: number; max: number; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className="h-2 w-full bg-paper-3" aria-hidden="true">
      <div className={`h-full ${className}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
