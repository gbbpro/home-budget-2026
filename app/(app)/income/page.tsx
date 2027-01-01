import { deleteIncome, saveIncome } from "@/app/actions";
import { getIncomes, type Income } from "@/lib/db";
import { FREQUENCIES, freqLabel, toMonthly, usd } from "@/lib/money";
import { AddPanel, amountProps, deleteFormClass, EditRow, Empty, Field, PageHeader } from "@/components/ui";
import SubmitButton from "@/components/SubmitButton";
import ConfirmButton from "@/components/ConfirmButton";

function IncomeForm({ income }: { income?: Income }) {
  return (
    <form action={saveIncome} className="grid gap-4 sm:grid-cols-2">
      {income && <input type="hidden" name="id" value={income.id} />}
      <Field label="Source"><input name="name" required defaultValue={income?.name} placeholder="Paycheck, side job…" className="input" /></Field>
      <Field label="Whose"><input name="owner" defaultValue={income?.owner ?? ""} placeholder="Optional" className="input" /></Field>
      <Field label="Amount (take-home)"><input name="amount" required defaultValue={income?.amount} placeholder="0.00" {...amountProps} /></Field>
      <Field label="How often">
        <select name="frequency" defaultValue={income?.frequency ?? "monthly"} className="input">
          {FREQUENCIES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      </Field>
      <Field label="Notes" className="sm:col-span-2"><input name="notes" defaultValue={income?.notes ?? ""} className="input" /></Field>
      <div className="sm:col-span-2"><SubmitButton>{income ? "Save changes" : "Add income"}</SubmitButton></div>
    </form>
  );
}

export default async function IncomePage() {
  const incomes = await getIncomes();
  const total = incomes.reduce((s, i) => s + toMonthly(i.amount, i.frequency), 0);

  return (
    <>
      <div className="relative">
        <PageHeader title="Income" subtitle={`${usd(total)} per month in total`} />
        <AddPanel action="Add income" open={incomes.length === 0}><IncomeForm /></AddPanel>
      </div>

      {incomes.length === 0 ? (
        <Empty>No income added yet.</Empty>
      ) : (
        <div className="[--cols:minmax(0,1fr)_12rem_16rem_8rem_1rem]">
          <div className="ledger-head"><span>Source</span><span>Whose</span><span>Paid</span><span className="text-right">Per month</span></div>
          <ul className="ledger">
            {incomes.map((i) => (
              <li key={i.id}>
                <EditRow
                  className="ledger-row"
                  summary={
                    <>
                      <div className="min-w-0 break-words">{i.name}</div>
                      <div className="ledger-meta">
                        <span>{i.owner}</span>
                        <span className="num">{usd(i.amount, true)} {freqLabel(i.frequency).toLowerCase()}</span>
                      </div>
                      <div className="num text-right font-semibold">{usd(toMonthly(i.amount, i.frequency))}<span className="small font-normal text-muted md:sr-only"> / month</span></div>
                    </>
                  }
                >
                  <IncomeForm income={i} />
                  <form action={deleteIncome} className={deleteFormClass}>
                    <input type="hidden" name="id" value={i.id} />
                    <ConfirmButton message={`Delete ${i.name}?`} label={`Delete ${i.name}`} />
                  </form>
                </EditRow>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
