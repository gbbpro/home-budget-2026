import { deleteBill, saveBill } from "@/app/actions";
import { getBills, type Bill } from "@/lib/db";
import { FREQUENCIES, freqLabel, ordinal, toMonthly, usd } from "@/lib/money";
import { BILL_CATEGORIES } from "@/lib/constants";
import { AddPanel, amountProps, deleteFormClass, EditRow, Empty, Field, PageHeader } from "@/components/ui";
import SubmitButton from "@/components/SubmitButton";
import ConfirmButton from "@/components/ConfirmButton";

function BillForm({ bill }: { bill?: Bill }) {
  return (
    <form action={saveBill} className="grid gap-4 sm:grid-cols-2">
      {bill && <input type="hidden" name="id" value={bill.id} />}
      <Field label="Bill"><input name="name" required defaultValue={bill?.name} placeholder="Electric, mortgage…" className="input" /></Field>
      <Field label="Category">
        <select name="category" defaultValue={bill?.category ?? "Other"} className="input">
          {BILL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Amount"><input name="amount" required defaultValue={bill?.amount} placeholder="0.00" {...amountProps} /></Field>
      <Field label="How often">
        <select name="frequency" defaultValue={bill?.frequency ?? "monthly"} className="input">
          {FREQUENCIES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      </Field>
      <Field label="Due day of month"><input name="due_day" type="number" min={1} max={31} defaultValue={bill?.due_day ?? ""} placeholder="e.g. 15" className="input" /></Field>
      <label className="check">
        <input type="checkbox" name="autopay" defaultChecked={bill?.autopay} /> Autopay
      </label>
      <Field label="Notes" className="sm:col-span-2"><input name="notes" defaultValue={bill?.notes ?? ""} className="input" /></Field>
      <div className="sm:col-span-2"><SubmitButton>{bill ? "Save changes" : "Add bill"}</SubmitButton></div>
    </form>
  );
}

export default async function BillsPage() {
  const bills = await getBills();
  const total = bills.reduce((s, b) => s + toMonthly(b.amount, b.frequency), 0);
  const groups = BILL_CATEGORIES.map((c) => ({ c, items: bills.filter((b) => b.category === c) }))
    .concat([{ c: "Other categories", items: bills.filter((b) => !BILL_CATEGORIES.includes(b.category)) }])
    .filter((g) => g.items.length);

  return (
    <>
      <div className="relative">
        <PageHeader title="Monthly bills" subtitle={`${usd(total)} per month across ${bills.length} bill${bills.length === 1 ? "" : "s"}`} />
        <AddPanel action="Add bill" open={bills.length === 0}><BillForm /></AddPanel>
      </div>

      {bills.length === 0 ? (
        <Empty>No bills added yet.</Empty>
      ) : (
        <div className="[--cols:minmax(0,1fr)_5rem_5rem_12rem_8rem_1rem]">
          <div className="ledger-head"><span>Bill</span><span>Due</span><span>Autopay</span><span>Billed as</span><span className="text-right">Per month</span></div>
          {groups.map((g, i) => {
            const sub = g.items.reduce((s, b) => s + toMonthly(b.amount, b.frequency), 0);
            return (
              <section key={g.c}>
                <div className={`ledger-group ${i === 0 ? "!mt-0" : ""}`}><h2 className="text-base">{g.c}</h2><span className="num text-muted">{usd(sub)}/mo</span></div>
                <ul className="ledger !border-t-0">
                  {g.items.map((b) => (
                    <li key={b.id}>
                      <EditRow
                        className="ledger-row"
                        summary={
                          <>
                            <div className="min-w-0 break-words">{b.name}{b.notes && <div className="small text-muted">{b.notes}</div>}</div>
                            <div className="ledger-meta">
                              <span>{b.due_day && <><span className="md:sr-only">Due the </span>{ordinal(b.due_day)}</>}</span>
                              <span>{b.autopay && "Auto"}</span>
                              <span className="num">{b.frequency !== "monthly" && `${usd(b.amount, true)} ${freqLabel(b.frequency).toLowerCase()}`}</span>
                            </div>
                            <div className="num text-right font-semibold">{usd(toMonthly(b.amount, b.frequency), true)}</div>
                          </>
                        }
                      >
                        <BillForm bill={b} />
                        <form action={deleteBill} className={deleteFormClass}>
                          <input type="hidden" name="id" value={b.id} />
                          <ConfirmButton message={`Delete ${b.name}?`} label={`Delete ${b.name}`} />
                        </form>
                      </EditRow>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
