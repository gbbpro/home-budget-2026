import Link from "next/link";
import { getBills, getFundBalance, getFundTransactions, getIncomes, getProjects, getSetting } from "@/lib/db";
import { forecastProjects } from "@/lib/forecast";
import { fmtMonth, ordinal, todayLocal, toMonthly, usd } from "@/lib/money";
import { Bar, Empty, PageHeader } from "@/components/ui";
import Trend from "@/components/Trend";
import { getAccountViews, getSnapshots, splitTotals } from "@/lib/accounts";
import { TimelineAxis, TimelineKey, TimelineTrack, timelineScale } from "@/components/Timeline";

export default async function Overview() {
  const [incomes, bills, projects, txs, balance, contribution, accounts, snapshots] = await Promise.all([
    getIncomes(), getBills(), getProjects(), getFundTransactions(), getFundBalance(),
    getSetting("monthly_fund_contribution", "0"), getAccountViews(), getSnapshots(),
  ]);
  const now = new Date(todayLocal() + "T12:00:00");
  const worth = splitTotals(accounts);
  const trend = snapshots.map((s) => ({ date: s.date, value: s.savings + s.investments }));
  const monthAgo = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const base = [...trend].reverse().find((p) => p.date <= monthAgo) ?? trend[0];
  const change30 = base && trend.length > 1 ? worth.total - base.value : null;
  const monthly = Number(contribution) || 0;
  const income = incomes.reduce((s, i) => s + toMonthly(i.amount, i.frequency), 0);
  const billsTotal = bills.reduce((s, b) => s + toMonthly(b.amount, b.frequency), 0);
  const left = income - billsTotal - monthly;

  const spent = new Map<number, number>();
  for (const t of txs) if (t.project_id && t.amount < 0) spent.set(t.project_id, (spent.get(t.project_id) ?? 0) - t.amount);
  const forecast = forecastProjects(projects, spent, balance, monthly, now);
  const openTotal = forecast.reduce((s, p) => s + p.remaining, 0);

  const today = now.getDate();
  const upcoming = bills
    .filter((b) => b.due_day && b.frequency === "monthly")
    .map((b) => ({ ...b, daysAway: (b.due_day! - today + 31) % 31 }))
    .sort((a, b) => a.daysAway - b.daysAway)
    .slice(0, 5);

  const byCategory = Object.entries(
    bills.reduce<Record<string, number>>((acc, b) => {
      acc[b.category] = (acc[b.category] ?? 0) + toMonthly(b.amount, b.frequency);
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const lineup = forecast.slice(0, 6);
  const scale = timelineScale(lineup, now);
  const share = (n: number) => `${(n / income) * 100}%`;

  return (
    <>
      <PageHeader title="This month" subtitle="Everything converted to a monthly amount" />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section aria-label="The month as a sum">
          <table className="w-full">
            <tbody>
              <SumRow label="Income" hint={`${incomes.length} source${incomes.length === 1 ? "" : "s"}`} value={usd(income)} />
              <SumRow label="Bills" swatch="bg-ink-2" hint={income ? `${Math.round((billsTotal / income) * 100)}% of income` : ""} value={`−${usd(billsTotal)}`} />
              <SumRow label="To home fund" swatch="bg-brand" hint="planned each month" value={`−${usd(monthly)}`} />
            </tbody>
            <tfoot>
              <tr className="border-t border-ink align-baseline">
                <th scope="row" className="pt-4 text-left text-xl font-semibold">Left over</th>
                <td className="small hidden pt-4 text-muted sm:table-cell">{left >= 0 ? "after bills and fund" : "over budget"}</td>
                <td className={`figure pt-4 text-right ${left < 0 ? "text-error" : ""}`}>{usd(left)}</td>
              </tr>
            </tfoot>
          </table>
          {income > 0 && left >= 0 && (
            <div className="mt-5 flex h-4 gap-0.5 bg-paper" role="img" aria-label="Share of income: bills, home fund, left over">
              <div className="bg-ink-2" style={{ width: share(billsTotal) }} />
              <div className="bg-brand" style={{ width: share(monthly) }} />
              <div className="flex-1 bg-paper-3" />
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2>Coming up</h2>
            <Link href="/bills" className="small whitespace-nowrap">All bills</Link>
          </div>
          {upcoming.length === 0 ? (
            <Empty>Add due days to your monthly bills to see them here.</Empty>
          ) : (
            <ul className="border-t border-rule">
              {upcoming.map((b) => (
                <li key={b.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-rule py-2">
                  <span className="small text-muted">{b.daysAway === 0 ? "today" : ordinal(b.due_day!)}</span>
                  <span className="min-w-0 break-words">{b.name}{b.autopay && <span className="small ml-2 whitespace-nowrap text-muted">auto</span>}</span>
                  <span className="num">{usd(b.amount, true)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {accounts.length > 0 && (
        <section className="mt-14 border-t border-ink pt-6">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2>Savings and investments</h2>
            <div className="small flex gap-4"><Link href="/savings">Savings</Link><Link href="/investments">Investing</Link></div>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <dl>
              <dt className="small text-muted">Total</dt>
              <dd className="figure w-fit">{usd(worth.total)}</dd>
              {change30 !== null && (
                <dd className={`amt small mt-1 w-fit ${change30 >= 0 ? "text-brand" : "text-error"}`}>
                  {change30 >= 0 ? "+" : "−"}{usd(Math.abs(change30))} since {new Date(base!.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </dd>
              )}
              <div className="mt-5 flex justify-between border-t border-rule py-2"><dt>Savings</dt><dd className="num">{usd(worth.savings)}</dd></div>
              <div className="flex justify-between border-y border-rule py-2"><dt>Investments</dt><dd className="num">{usd(worth.investments)}</dd></div>
            </dl>
            {trend.length > 1 ? (
              <Trend points={trend} />
            ) : (
              <p className="small text-muted">A trend line appears here once balances have been updated on more than one day.</p>
            )}
          </div>
        </section>
      )}

      <section className="mt-14 border-t border-ink pt-6">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2>Home improvement fund</h2>
          <Link href="/fund" className="small whitespace-nowrap">Manage fund</Link>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
          <div>
            <p><span className="figure">{usd(balance)}</span> <span className="text-muted">saved</span></p>
            <p className="amt small mb-3 mt-1 text-muted">{usd(openTotal)} needed for open projects</p>
            <Bar value={balance} max={openTotal} />
          </div>
          <div className="min-w-0">
            {lineup.length === 0 ? (
              <Empty>No open projects yet. <Link href="/projects">Add one</Link>.</Empty>
            ) : (
              <>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2"><h3>Project line-up</h3><TimelineKey /></div>
                <div className="[--cols:11rem_minmax(0,1fr)_6rem]">
                  <div className="tl-row !py-0"><span className="hidden md:block" /><div className="tl-plot"><TimelineAxis scale={scale} /></div></div>
                  <ul>
                    {lineup.map((p, i) => (
                      <li key={p.id} className="tl-row !py-2">
                        <div className="min-w-0 break-words">{p.name}<div className="amt small text-muted">{usd(p.remaining)} to go</div></div>
                        <div className="tl-plot"><TimelineTrack project={p} after={lineup[i - 1]} scale={scale} /></div>
                        <div className={`small text-right ${!p.fundedNow && p.behindSchedule ? "text-error" : ""}`}>
                          {p.fundedNow ? "Funded" : p.affordableBy ? `~${fmtMonth(p.affordableBy)}` : "Set a monthly amount"}
                          {!p.fundedNow && p.affordableBy && p.behindSchedule && <span className="sr-only">, after the target start</span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {byCategory.length > 0 && (
        <section className="mt-14 border-t border-ink pt-6">
          <h2 className="mb-5">Bills by category</h2>
          <ul className="space-y-3">
            {byCategory.map(([cat, amt]) => (
              <li key={cat} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 md:grid-cols-[11rem_minmax(0,1fr)_5rem]">
                <span>{cat}</span>
                <span className="num text-right md:order-last">{usd(amt)}</span>
                <div className="col-span-2 md:col-span-1"><Bar value={amt} max={billsTotal} className="bg-ink-2" /></div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function SumRow({ label, hint, value, swatch }: { label: string; hint: string; value: string; swatch?: string }) {
  return (
    <tr className="border-t border-rule align-baseline">
      <th scope="row" className="py-3 text-left font-normal">
        {label}
        {swatch && <span aria-hidden="true" className={`ml-2 inline-block h-2.5 w-2.5 ${swatch}`} />}
        <span className="small block text-muted sm:hidden">{hint}</span>
      </th>
      <td className="small hidden py-3 text-muted sm:table-cell">{hint}</td>
      <td className="num py-3 text-right text-xl">{value}</td>
    </tr>
  );
}
