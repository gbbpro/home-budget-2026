import { deleteProject, saveProject } from "@/app/actions";
import { getFundBalance, getFundTransactions, getProjects, getSetting, type Project } from "@/lib/db";
import { forecastProjects } from "@/lib/forecast";
import { fmtDate, fmtMonth, todayLocal, usd } from "@/lib/money";
import { PRIORITIES, STATUSES } from "@/lib/constants";
import { TimelineAxis, TimelineKey, TimelineTrack, timelineScale } from "@/components/Timeline";
import { AddPanel, amountProps, Bar, deleteFormClass, EditRow, Empty, Field, Figure, Figures, PageHeader } from "@/components/ui";
import SubmitButton from "@/components/SubmitButton";
import ConfirmButton from "@/components/ConfirmButton";

function ProjectForm({ project }: { project?: Project }) {
  return (
    <form action={saveProject} className="grid gap-4 sm:grid-cols-2">
      {project && <input type="hidden" name="id" value={project.id} />}
      <Field label="Project"><input name="name" required defaultValue={project?.name} placeholder="Repaint the deck" className="input" /></Field>
      <Field label="Room / area"><input name="room" defaultValue={project?.room ?? ""} placeholder="Backyard" className="input" /></Field>
      <Field label="Estimate"><input name="estimate" required defaultValue={project?.estimate} placeholder="0" {...amountProps} /></Field>
      <Field label="Actual cost (when known)"><input name="actual_cost" defaultValue={project?.actual_cost ?? ""} {...amountProps} /></Field>
      <Field label="Status">
        <select name="status" defaultValue={project?.status ?? "idea"} className="input">
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </Field>
      <Field label="Priority">
        <select name="priority" defaultValue={project?.priority ?? 2} className="input">
          {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
      </Field>
      <Field label="Target start"><input name="target_start" type="date" defaultValue={project?.target_start ?? ""} className="input" /></Field>
      <Field label="Target finish"><input name="target_end" type="date" defaultValue={project?.target_end ?? ""} className="input" /></Field>
      <Field label="Details" className="sm:col-span-2">
        <textarea name="description" rows={3} defaultValue={project?.description ?? ""} placeholder="Quotes, contractor, materials…" className="input" />
      </Field>
      <div className="sm:col-span-2"><SubmitButton>{project ? "Save changes" : "Add project"}</SubmitButton></div>
    </form>
  );
}

const targetDates = (p: Project) =>
  p.target_start && p.target_end ? `${fmtDate(p.target_start)} to ${fmtDate(p.target_end)}`
  : p.target_start ? `Starts ${fmtDate(p.target_start)}`
  : p.target_end ? `Finish by ${fmtDate(p.target_end)}`
  : null;

const statusOf = (s: string) => STATUSES.find((x) => x.value === s) ?? STATUSES[0];

export default async function ProjectsPage() {
  const [projects, txs, balance, contribution] = await Promise.all([
    getProjects(), getFundTransactions(), getFundBalance(), getSetting("monthly_fund_contribution", "0"),
  ]);
  const today = new Date(todayLocal() + "T12:00:00");
  const monthly = Number(contribution) || 0;
  const spent = new Map<number, number>();
  for (const t of txs) if (t.project_id && t.amount < 0) spent.set(t.project_id, (spent.get(t.project_id) ?? 0) - t.amount);
  const forecast = forecastProjects(projects, spent, balance, monthly, today);
  const scale = timelineScale(forecast, today);

  const open = projects.filter((p) => p.status !== "done");
  const done = projects.filter((p) => p.status === "done");
  const openEstimate = open.reduce((s, p) => s + p.estimate, 0);
  const doneActual = done.reduce((s, p) => s + (p.actual_cost ?? p.estimate), 0);

  const editPanel = (p: Project) => (
    <>
      <ProjectForm project={p} />
      <form action={deleteProject} className={deleteFormClass}>
        <input type="hidden" name="id" value={p.id} />
        <ConfirmButton message={`Delete ${p.name}? Fund entries tied to it are kept.`} label={`Delete ${p.name}`} />
      </form>
    </>
  );
  const name = (p: Project) => (
    <div className="min-w-0 break-words">
      <div className="font-semibold">{p.name}</div>
      {p.room && <div className="small text-muted">{p.room}</div>}
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        <span className={`tag ${statusOf(p.status).cls}`}>{statusOf(p.status).label}</span>
        {p.priority === 1 && p.status !== "done" && <span className="tag tag-high">High priority</span>}
      </div>
    </div>
  );

  return (
    <>
      <div className="relative">
        <PageHeader title="Home projects" subtitle="Estimates, timeframes, and when the fund can cover each one" />
        <AddPanel action="Add project" open={projects.length === 0}><ProjectForm /></AddPanel>
      </div>

      <Figures>
        <Figure lead label="Open estimates" value={usd(openEstimate)} />
        <Figure label="Open projects" value={String(open.length)} />
        <Figure label="Fund balance" value={usd(balance)} />
        <Figure label="Completed" value={usd(doneActual)} hint={`${done.length} project${done.length === 1 ? "" : "s"}`} />
      </Figures>

      {projects.length === 0 && <Empty>No projects yet.</Empty>}

      {open.length > 0 && (
        <section aria-label="Open projects" className="[--cols:15rem_minmax(0,1fr)_6rem_1rem]">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
            <p className="small text-muted">In line by status, then priority, then target date. Forecast assumes <span className="amt">{usd(monthly)}</span>/month into the fund.</p>
            <TimelineKey />
          </div>
          <div className="tl-row !py-0"><span className="hidden md:block" /><div className="tl-plot"><TimelineAxis scale={scale} /></div></div>
          <ul className="ledger">
            {forecast.map((p, i) => {
              const spentOn = spent.get(p.id) ?? 0;
              return (
                <li key={p.id}>
                  <EditRow
                    className="tl-row"
                    summary={
                      <>
                        {name(p)}
                        <div className="tl-plot min-w-0">
                          <TimelineTrack project={p} after={forecast[i - 1]} scale={scale} />
                          <div className="small mt-2 flex flex-wrap justify-between gap-x-6 gap-y-1">
                            <span className={!p.fundedNow && p.behindSchedule ? "text-error" : "text-ink-2"}>
                              {p.fundedNow
                                ? "Covered by the fund today"
                                : p.affordableBy
                                  ? `Fund reaches it around ${fmtMonth(p.affordableBy)}${p.behindSchedule ? ", after the target start" : ""}`
                                  : "Set a monthly contribution on the Fund page to see when it’s affordable"}
                            </span>
                            {targetDates(p) && <span className="text-muted">{targetDates(p)}</span>}
                          </div>
                          {spentOn > 0 && (
                            <div className="small mt-2 flex items-center gap-3 text-muted">
                              <span className="w-32"><Bar value={spentOn} max={p.estimate} className={spentOn > p.estimate ? "bg-error" : "bg-ink-2"} /></span>
                              <span className="amt">{usd(spentOn)} spent of {usd(p.estimate)}</span>
                            </div>
                          )}
                          {p.description && <p className="mt-2 whitespace-pre-line text-ink-2">{p.description}</p>}
                        </div>
                        <div className="text-right"><div className="num font-semibold">{usd(p.estimate)}</div><div className="small text-muted">estimate</div></div>
                      </>
                    }
                  >
                    {editPanel(p)}
                  </EditRow>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {done.length > 0 && (
        <section className="mt-12 [--cols:15rem_minmax(0,1fr)_6rem_1rem]">
          <h2 className="mb-3">Done</h2>
          <ul className="ledger">
            {done.map((p) => (
              <li key={p.id}>
                <EditRow
                  className="tl-row"
                  summary={
                    <>
                      {name(p)}
                      <div className="tl-plot small text-muted">
                        {targetDates(p)}
                        {p.description && <p className="mt-1 whitespace-pre-line text-ink-2">{p.description}</p>}
                      </div>
                      <div className="text-right">
                        <div className="num font-semibold">{usd(p.actual_cost ?? p.estimate)}</div>
                        <div className="amt small text-muted">{p.actual_cost != null ? `est. ${usd(p.estimate)}` : "estimate"}</div>
                      </div>
                    </>
                  }
                >
                  {editPanel(p)}
                </EditRow>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
