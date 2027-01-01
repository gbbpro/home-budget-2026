import { addFundTransaction, deleteFundTransaction, saveMonthlyContribution } from "@/app/actions";
import { getFundBalance, getFundTransactions, getProjects, getSetting } from "@/lib/db";
import { fmtDate, todayLocal, usd } from "@/lib/money";
import { amountProps, Empty, Field, Figure, Figures, PageHeader } from "@/components/ui";
import SubmitButton from "@/components/SubmitButton";
import ConfirmButton from "@/components/ConfirmButton";

export default async function FundPage() {
  const [txs, balance, projects, contribution] = await Promise.all([
    getFundTransactions(), getFundBalance(), getProjects(), getSetting("monthly_fund_contribution", "0"),
  ]);
  const monthly = Number(contribution) || 0;
  const today = todayLocal();
  const year = today.slice(0, 4);
  const ytdIn = txs.filter((t) => t.amount > 0 && t.tx_date.startsWith(year)).reduce((s, t) => s + t.amount, 0);
  const ytdOut = txs.filter((t) => t.amount < 0 && t.tx_date.startsWith(year)).reduce((s, t) => s - t.amount, 0);

  return (
    <>
      <PageHeader title="Home improvement fund" subtitle="Money set aside for projects around the house" />

      <Figures>
        <Figure lead label="Balance" value={usd(balance, true)} bad={balance < 0} />
        <Figure label="Planned monthly" value={usd(monthly)} />
        <Figure label={`Added in ${year}`} value={usd(ytdIn)} />
        <Figure label={`Spent in ${year}`} value={usd(ytdOut)} />
      </Figures>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="well">
          <h2 className="mb-4">Record money in or out</h2>
          <form action={addFundTransaction} className="grid gap-4 sm:grid-cols-2">
            <div className="flex gap-2 sm:col-span-2" role="radiogroup" aria-label="Deposit or spend">
              <label className="choice"><input type="radio" name="kind" value="deposit" defaultChecked /> Deposit</label>
              <label className="choice"><input type="radio" name="kind" value="withdraw" /> Spend</label>
            </div>
            <Field label="Amount"><input name="amount" required placeholder="0.00" {...amountProps} /></Field>
            <Field label="Date"><input name="tx_date" type="date" defaultValue={today} className="input" /></Field>
            <Field label="For project (optional)" className="sm:col-span-2">
              <select name="project_id" className="input" defaultValue="">
                <option value="">None</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
            <Field label="Note" className="sm:col-span-2"><input name="note" placeholder="Paycheck transfer, Home Depot…" className="input" /></Field>
            <div className="sm:col-span-2"><SubmitButton>Save</SubmitButton></div>
          </form>
        </div>

        <div className="min-w-0">
          <section>
            <h2 id="contribution">Monthly contribution</h2>
            <p id="contribution-help" className="small mb-4 mt-2 text-muted">How much you plan to set aside each month. It’s subtracted on the overview and used to forecast when projects are affordable.</p>
            <form action={saveMonthlyContribution} className="flex max-w-xs gap-2">
              <input name="amount" aria-labelledby="contribution" aria-describedby="contribution-help" defaultValue={monthly || ""} placeholder="0" {...amountProps} />
              <SubmitButton className="btn btn-quiet">Set</SubmitButton>
            </form>
          </section>

        <section className="mt-10">
          <h2 className="mb-3">History</h2>
          {txs.length === 0 ? (
            <Empty>No deposits or spending recorded yet.</Empty>
          ) : (
            <ul className="ledger">
              {txs.map((t) => (
                <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 py-3">
                  <div className="min-w-0 break-words">
                    {t.note || (t.amount > 0 ? "Deposit" : "Spent")}
                    <div className="small flex flex-wrap gap-x-4 text-muted">
                      <span className="date">{fmtDate(t.tx_date)}</span>
                      {t.project_name && <span>{t.project_name}</span>}
                      {t.created_by && <span>by {t.created_by}</span>}
                    </div>
                  </div>
                  <span className={`num font-semibold ${t.amount > 0 ? "text-brand" : ""}`}>
                    {t.amount > 0 ? "+" : "−"}{usd(Math.abs(t.amount), true)}
                  </span>
                  <form action={deleteFundTransaction} className="delete-quiet">
                    <input type="hidden" name="id" value={t.id} />
                    <ConfirmButton message="Delete this entry?" label={`Delete ${t.note || (t.amount > 0 ? "deposit" : "spending")}, ${fmtDate(t.tx_date)}`} />
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
        </div>
      </div>
    </>
  );
}
