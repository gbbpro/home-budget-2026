import { deleteAccount, deleteHolding, refreshPrices, saveHolding } from "@/app/actions";
import { INVEST_KINDS, getAccountViews, isCashKind, kindLabel, type HoldingView } from "@/lib/accounts";
import { pricesEnabled } from "@/lib/prices";
import { usd } from "@/lib/money";
import { AddPanel, amountProps, Bar, deleteFormClass, EditPanel, EditRow, Empty, Field, Figure, Figures, PageHeader } from "@/components/ui";
import AccountForm from "@/components/AccountForm";
import SubmitButton from "@/components/SubmitButton";
import ConfirmButton from "@/components/ConfirmButton";

const signed = (n: number) => (n >= 0 ? "+" : "−") + usd(Math.abs(n));
const pct = (part: number, whole: number) => (whole ? `${part >= 0 ? "+" : "−"}${Math.abs((part / whole) * 100).toFixed(1)}%` : "");
const tone = (n: number | null) => (n === null ? "text-muted" : n >= 0 ? "text-brand" : "text-error");

function HoldingForm({ accountId, h }: { accountId: number; h?: HoldingView }) {
  return (
    <form action={saveHolding} className="grid grid-cols-2 gap-4 sm:grid-cols-6">
      <input type="hidden" name="account_id" value={accountId} />
      {h && <input type="hidden" name="id" value={h.id} />}
      <Field label="Ticker" className="sm:col-span-2"><input name="symbol" required defaultValue={h?.symbol} placeholder="VTI" className="input uppercase" /></Field>
      <Field label="Shares" className="sm:col-span-2"><input name="shares" required defaultValue={h?.shares} placeholder="10" {...amountProps} /></Field>
      <Field label="Total cost" className="col-span-2"><input name="cost_basis" defaultValue={h?.cost_basis ?? ""} placeholder="What you paid" {...amountProps} /></Field>
      <Field label="Price (if no live quote)" className="col-span-2 sm:col-span-3"><input name="price" defaultValue={h?.price ?? ""} placeholder="Optional" {...amountProps} /></Field>
      <Field label="Name" className="col-span-2 sm:col-span-3"><input name="name" defaultValue={h?.name ?? ""} placeholder="Optional" className="input" /></Field>
      <div className="col-span-2 sm:col-span-6"><SubmitButton>{h ? "Save holding" : "Add holding"}</SubmitButton></div>
    </form>
  );
}

export default async function InvestmentsPage() {
  const accounts = (await getAccountViews()).filter((a) => !isCashKind(a.kind));
  const total = accounts.reduce((s, a) => s + a.total, 0);
  const allHoldings = accounts.flatMap((a) => a.holdings);
  const withGain = allHoldings.filter((h) => h.gain !== null);
  const gain = withGain.reduce((s, h) => s + h.gain!, 0);
  const basis = withGain.reduce((s, h) => s + h.cost_basis!, 0);
  const day = allHoldings.reduce((s, h) => s + (h.dayChange ?? 0), 0);
  const live = pricesEnabled();
  const lastPriced = allHoldings.map((h) => h.price_updated_at).filter(Boolean).sort().pop();

  // Combine the same ticker across accounts for the "top holdings" list.
  const bySymbol = new Map<string, number>();
  for (const h of allHoldings) bySymbol.set(h.symbol, (bySymbol.get(h.symbol) ?? 0) + h.value);
  const top = [...bySymbol.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <>
      <div className="relative">
        <PageHeader title="Investments" subtitle="Brokerage, retirement and other portfolios" />
        <AddPanel action="Add account" open={accounts.length === 0}>
          <AccountForm kinds={INVEST_KINDS} cashLabel="Uninvested cash" showApy={false} />
        </AddPanel>
      </div>

      <Figures>
        <Figure lead label="Portfolio value" value={usd(total)} />
        <Figure label="Total gain" value={withGain.length ? signed(gain) : "Not yet"} bad={gain < 0} hint={withGain.length ? `${pct(gain, basis)} on ${usd(basis)} invested` : "add cost to see gains"} />
        <Figure label="Today" value={live ? signed(day) : "Not yet"} bad={day < 0} hint={live ? "vs. previous close" : "needs live prices"} />
        <Figure label="Accounts" value={String(accounts.length)} hint={`${allHoldings.length} holdings`} />
      </Figures>

      {!live && (
        <p className="small mb-8 max-w-prose text-muted">
          Prices are entered by hand. For live stock and ETF prices, add a free Finnhub key as <code className="break-words">FINNHUB_API_KEY</code> in Vercel (see README).
        </p>
      )}
      {live && allHoldings.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <form action={refreshPrices}><SubmitButton className="btn btn-quiet">Refresh prices</SubmitButton></form>
          {lastPriced && <p className="small text-muted">Prices last updated {new Date(lastPriced).toLocaleString("en-US", { timeZone: "America/Denver", dateStyle: "medium", timeStyle: "short" })}</p>}
        </div>
      )}

      {accounts.length === 0 ? (
        <Empty>No investment accounts yet. Add one, then add the stocks or funds you hold in it.</Empty>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,17fr)_minmax(0,7fr)]">
          <div className="space-y-12 [--cols:minmax(0,1fr)_5rem_5.5rem_9rem_6rem_1rem]">
            {accounts.map((a) => (
              <section key={a.id}>
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div className="min-w-0 break-words">
                    <h2>{a.name}</h2>
                    <div className="small flex flex-wrap gap-x-4 text-muted">
                      <span>{kindLabel(a.kind)}</span>
                      {a.institution && <span>{a.institution}</span>}
                      {a.owner && <span>{a.owner}</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="num text-xl font-semibold">{usd(a.total)}</div>
                    {a.gain !== null && <div className={`num small ${tone(a.gain)}`}>{signed(a.gain)} {pct(a.gain, a.invested ?? 0)}</div>}
                  </div>
                </div>

                {a.holdings.length > 0 && (
                  <div className="ledger-head"><span>Holding</span><span className="text-right">Shares</span><span className="text-right">Price</span><span className="text-right">Gain</span><span className="text-right">Value</span></div>
                )}
                <ul className="ledger">
                  {a.holdings.map((h) => (
                    <li key={h.id}>
                      <EditRow
                        className="ledger-row"
                        summary={
                          <>
                            <div className="min-w-0 break-words"><span className="font-semibold">{h.symbol}</span>{h.name && <div className="small text-muted">{h.name}</div>}</div>
                            <div className="ledger-meta md:text-right">
                              <span className="num">{h.shares.toLocaleString("en-US", { maximumFractionDigits: 4 })}<span className="md:sr-only"> shares</span></span>
                              {h.priced ? <span className="num"><span className="md:sr-only">at </span>{usd(h.price!, true)}</span> : <span>no price yet</span>}
                              <span className={`num ${h.gain === null ? "" : h.gain >= 0 ? "!text-brand" : "!text-error"}`}>{h.gain !== null && `${signed(h.gain)} ${pct(h.gain, h.cost_basis ?? 0)}`}</span>
                            </div>
                            <div className="num text-right font-semibold">{usd(h.value)}</div>
                          </>
                        }
                      >
                        <HoldingForm accountId={a.id} h={h} />
                        <form action={deleteHolding} className={deleteFormClass}>
                          <input type="hidden" name="id" value={h.id} />
                          <ConfirmButton message={`Remove ${h.symbol}?`} label={`Remove holding ${h.symbol}`}>Remove holding</ConfirmButton>
                        </form>
                      </EditRow>
                    </li>
                  ))}
                  {a.cash_balance !== 0 && (
                    <li className="flex justify-between py-3 pr-7 md:pr-8"><span className="text-muted">Cash</span><span className="num">{usd(a.cash_balance)}</span></li>
                  )}
                </ul>

                <EditPanel label="Add holding"><HoldingForm accountId={a.id} /></EditPanel>
                <EditPanel label="Edit account">
                  <AccountForm account={a} kinds={INVEST_KINDS} cashLabel="Uninvested cash" showApy={false} />
                  <form action={deleteAccount} className={deleteFormClass}>
                    <input type="hidden" name="id" value={a.id} />
                    <ConfirmButton message={`Delete ${a.name} and all its holdings?`} label={`Delete account ${a.name}`}>Delete account</ConfirmButton>
                  </form>
                </EditPanel>
              </section>
            ))}
          </div>

          <div className="space-y-10">
            <section>
              <h2 className="mb-4">By account</h2>
              <ul className="space-y-3">
                {accounts.map((a) => (
                  <li key={a.id}>
                    <div className="mb-1 flex justify-between gap-3"><span className="min-w-0 break-words">{a.name}</span><span className="num">{total ? Math.round((a.total / total) * 100) : 0}%</span></div>
                    <Bar value={a.total} max={total} />
                  </li>
                ))}
              </ul>
            </section>
            {top.length > 0 && (
              <section>
                <h2 className="mb-4">Top holdings</h2>
                <ul className="space-y-3">
                  {top.map(([sym, val]) => (
                    <li key={sym}>
                      <div className="mb-1 grid grid-cols-[minmax(0,1fr)_auto_3rem] gap-2"><span>{sym}</span><span className="num">{usd(val)}</span><span className="num text-right text-muted">{total ? Math.round((val / total) * 100) : 0}%</span></div>
                      <Bar value={val} max={total} className="bg-ink-2" />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}
    </>
  );
}
