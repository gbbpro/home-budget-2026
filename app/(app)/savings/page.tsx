import { deleteAccount, updateBalance } from "@/app/actions";
import { CASH_KINDS, getAccountViews, isCashKind, kindLabel } from "@/lib/accounts";
import { usd } from "@/lib/money";
import { AddPanel, amountProps, Bar, deleteFormClass, EditPanel, Empty, Figure, Figures, PageHeader } from "@/components/ui";
import AccountForm from "@/components/AccountForm";
import SubmitButton from "@/components/SubmitButton";
import ConfirmButton from "@/components/ConfirmButton";

export default async function SavingsPage() {
  const accounts = (await getAccountViews()).filter((a) => isCashKind(a.kind));
  const total = accounts.reduce((s, a) => s + a.total, 0);
  const monthlyInterest = accounts.reduce((s, a) => s + (a.apy ? (a.total * a.apy) / 100 / 12 : 0), 0);
  const blendedApy = total > 0 ? (monthlyInterest * 12 * 100) / total : 0;

  return (
    <>
      <div className="relative">
        <PageHeader title="Savings" subtitle="Bank, savings and cash accounts" />
        <AddPanel action="Add account" open={accounts.length === 0}><AccountForm kinds={CASH_KINDS} /></AddPanel>
      </div>

      <Figures>
        <Figure lead label="Total saved" value={usd(total)} />
        <Figure label="Interest / month" value={usd(monthlyInterest)} hint="estimated from APY" />
        <Figure label="Average APY" value={`${blendedApy.toFixed(2)}%`} hint="weighted by balance" />
      </Figures>

      {accounts.length === 0 ? (
        <Empty>No savings accounts yet.</Empty>
      ) : (
        <ul className="ledger">
          {accounts.map((a) => (
            <li key={a.id} className="py-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,16rem)_9rem_16rem]">
                <div className="min-w-0 break-words">
                  <h2 className="text-base">{a.name}</h2>
                  <div className="small flex flex-wrap gap-x-4 text-muted">
                    <span>{kindLabel(a.kind)}</span>
                    {a.institution && <span>{a.institution}</span>}
                    {a.owner && <span>{a.owner}</span>}
                    {a.apy ? <span>{a.apy}% APY</span> : null}
                  </div>
                </div>
                <div className="text-right lg:order-3">
                  <div className="num text-xl font-semibold">{usd(a.total, true)}</div>
                  <div className="small text-muted">Updated {new Date(a.updated_at).toLocaleDateString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", year: "numeric" })}</div>
                </div>
                <div className={`col-span-2 lg:order-2 lg:col-span-1 lg:block lg:pt-2 ${a.goal ? "" : "hidden"}`}>
                  {a.goal ? (
                    <>
                      <Bar value={a.total} max={a.goal} />
                      <div className="amt small mt-1 w-fit text-muted">
                        {a.total >= a.goal ? `Goal of ${usd(a.goal)} reached` : `${usd(a.goal - a.total)} to go to reach ${usd(a.goal)}`}
                      </div>
                    </>
                  ) : null}
                </div>
                <form action={updateBalance} className="col-span-2 flex gap-2 lg:order-4 lg:col-span-1">
                  <input type="hidden" name="id" value={a.id} />
                  <input name="cash_balance" placeholder="New balance" aria-label={`New balance for ${a.name}`} {...amountProps} />
                  <SubmitButton className="btn btn-quiet">Update</SubmitButton>
                </form>
              </div>
              <EditPanel label="Edit details">
                <AccountForm account={a} kinds={CASH_KINDS} />
                <form action={deleteAccount} className={deleteFormClass}>
                  <input type="hidden" name="id" value={a.id} />
                  <ConfirmButton message={`Delete ${a.name}?`} label={`Delete ${a.name}`} />
                </form>
              </EditPanel>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
