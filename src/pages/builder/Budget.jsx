import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Printer, Download, AlertTriangle } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Section, Badge, RTable, InvStatus, Stat } from '../../components/kit'
import { Modal, Field } from '../../components/ui'
import { budget, billingFor, contractValue } from '../../lib/calc'
import { COST_CATEGORIES } from '../../data/seed'
import { buildXlsx } from '../../lib/xlsx'
import { pkr, fmtDate } from '../../lib/format'

export function BudgetBars({ b, compact }) {
  const max = Math.max(...b.lines.map((l) => Math.max(l.budget, l.forecast)), 1)
  return (
    <ul className="space-y-3">
      {b.lines.map((l) => (
        <li key={l.id}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium flex items-center gap-1.5">{l.category}{l.flag === 'over' && <AlertTriangle className="h-3.5 w-3.5 text-bad" aria-label="Over budget" />}</span>
            <span className={clsx('num', l.flag === 'over' ? 'text-bad font-semibold' : l.pct > 0 ? 'text-brass-dark font-medium' : 'text-slate')}>{l.pct > 0 ? `+${l.pct.toFixed(1)}% ` : ''}{pkr(l.actual + l.committed)} of {pkr(l.budget)}</span>
          </div>
          <div className="relative mt-1 h-3 rounded-full bg-mist overflow-hidden" role="img" aria-label={`${l.category}: spent ${pkr(l.actual)}, committed ${pkr(l.committed)}, budget ${pkr(l.budget)}`}>
            <div className={clsx('absolute inset-y-0 left-0', l.flag === 'over' ? 'bg-bad' : 'bg-ink-soft')} style={{ width: `${(l.actual / max) * 100}%` }} />
            <div className={clsx('absolute inset-y-0', l.flag === 'over' ? 'bg-bad/40' : 'bg-brass/60')} style={{ left: `${(l.actual / max) * 100}%`, width: `${(l.committed / max) * 100}%` }} />
            <div className="absolute inset-y-[-2px] w-0.5 bg-ink" style={{ left: `${(l.budget / max) * 100}%` }} />
          </div>
        </li>
      ))}
      {!compact && <li className="flex flex-wrap gap-4 pt-1 text-xs text-slate"><span className="flex items-center gap-1.5"><span className="h-2.5 w-4 rounded bg-ink-soft" />Spent</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-4 rounded bg-brass/60" />Committed</span><span className="flex items-center gap-1.5"><span className="h-3 w-0.5 bg-ink" />Budget</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-4 rounded bg-bad" />Over the warning level</span></li>}
    </ul>
  )
}

export function ProjectBudget({ p }) {
  const s = useBuild()
  const b = budget(s, p.id)
  const bill = billingFor(s, p.id)
  const [add, setAdd] = useState(false)
  const [cat, setCat] = useState('All')
  const costs = s.costs.filter((c) => c.projectId === p.id && (cat === 'All' || c.category === cat)).sort((a, c) => c.date.localeCompare(a.date))
  const pos = s.purchaseOrders.filter((x) => x.projectId === p.id)
  const exportX = () => {
    const blob = buildXlsx({ sheetName: 'Budget', columns: [{ header: 'Category', width: 22 }, { header: 'Budget (PKR)', type: 'number', width: 16 }, { header: 'Spent (PKR)', type: 'number', width: 16 }, { header: 'Committed (PKR)', type: 'number', width: 16 }, { header: 'Forecast (PKR)', type: 'number', width: 16 }, { header: 'Variance (PKR)', type: 'number', width: 16 }, { header: 'Variance %', type: 'number' }],
      rows: [...b.lines.map((l) => [l.category, l.budget, l.actual, l.committed, l.forecast, l.variance, Math.round(l.pct * 10) / 10]), ['Total', b.budget, b.actual, b.committed, b.forecast, b.variance, Math.round(b.pct * 10) / 10]] })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${p.code}-budget.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  if (!b.lines.length) return <Section title="No budget yet"><p className="text-slate">Approve and convert the estimate to create the budget.</p><Link to="/estimates" className="btn btn-outline mt-3">Open estimates</Link></Section>
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Stat label="Contract value" value={pkr(contractValue(s, p))} sub={`${pkr(contractValue(s, p) - b.forecast)} forecast margin`} />
        <Stat label="Budget" value={pkr(b.budget)} />
        <Stat label="Spent" value={pkr(b.actual)} sub={`${Math.round((b.actual / b.budget) * 100)}% of budget`} />
        <Stat label="Committed" value={pkr(b.committed)} sub="Orders not yet paid" />
        <Stat label="Forecast to finish" value={pkr(b.forecast)} tone={b.pct > 0 ? 'warn' : 'ok'} sub={b.pct > 0 ? `${pkr(b.variance)} over (+${b.pct.toFixed(1)}%)` : 'Within budget'} />
      </div>
      <div className="grid xl:grid-cols-[1.2fr_1fr] gap-6 items-start">
        <Section title="Budget versus actual" action={<div className="flex gap-2"><button className="btn btn-outline btn-sm" onClick={exportX}><Download className="h-4 w-4" />Excel</button><Link to={`/print/budget/${p.id}`} className="btn btn-outline btn-sm"><Printer className="h-4 w-4" />PDF</Link></div>}>
          <BudgetBars b={b} />
          <p className="mt-3 text-xs text-slate">Categories are flagged when the forecast passes {s.settings.budgetWarnPct}% over budget. Change the level in Settings.</p>
        </Section>
        <Section title="By category">
          <div className="overflow-x-auto -mx-5"><table className="w-full text-sm min-w-[480px]">
            <thead className="text-left text-slate"><tr className="border-b border-line"><th className="px-5 py-2 font-medium">Category</th><th className="px-2 py-2 font-medium text-right">Budget</th><th className="px-2 py-2 font-medium text-right">Forecast</th><th className="px-5 py-2 font-medium text-right">Variance</th></tr></thead>
            <tbody>{b.lines.map((l) => <tr key={l.id} className="border-b border-line/70"><td className="px-5 py-2">{l.category}</td><td className="px-2 py-2 text-right num">{l.budget.toLocaleString('en-PK')}</td><td className="px-2 py-2 text-right num">{l.forecast.toLocaleString('en-PK')}</td><td className={clsx('px-5 py-2 text-right num', l.flag === 'over' ? 'text-bad font-semibold' : l.variance > 0 ? 'text-brass-dark' : 'text-slate')}>{l.variance > 0 ? `+${l.variance.toLocaleString('en-PK')}` : '0'}</td></tr>)}</tbody>
            <tfoot><tr className="font-semibold"><td className="px-5 py-2">Total (PKR)</td><td className="px-2 py-2 text-right num">{b.budget.toLocaleString('en-PK')}</td><td className="px-2 py-2 text-right num">{b.forecast.toLocaleString('en-PK')}</td><td className="px-5 py-2 text-right num">{b.variance > 0 ? `+${b.variance.toLocaleString('en-PK')}` : '0'}</td></tr></tfoot>
          </table></div>
        </Section>
      </div>
      <Section title="Billing schedule and invoices">
        <div className="-mx-5 -mb-5"><RTable rows={bill.rows} columns={[
          { h: 'Milestone', cell: (r) => <span className="font-medium">{r.name}</span> },
          { h: 'Share', cell: (r) => (r.pct ? `${r.pct}%` : 'Change') },
          { h: 'Amount', right: true, num: true, cell: (r) => r.amount.toLocaleString('en-PK') },
          { h: 'Due', cell: (r) => fmtDate(r.due, { day: 'numeric', month: 'short', year: 'numeric' }) },
          { h: 'Invoice', cell: (r) => r.invoiceNo || '—' },
          { h: 'Status', cell: (r) => <InvStatus s={r.status} /> },
          { h: '', cell: (r) => (r.status === 'Upcoming' ? <button className="btn btn-outline btn-sm" onClick={() => s.markInvoice(r.id, 'Invoiced')}>Issue invoice</button> : r.status !== 'Paid' ? <button className="btn btn-outline btn-sm" onClick={() => s.markInvoice(r.id, 'Paid')}>Record payment</button> : null) },
        ]} /></div>
        <p className="mt-6 text-xs text-slate">Payments are recorded for the demo. No real money moves.</p>
      </Section>
      <Section title="Cost log" action={<div className="flex gap-2"><select className="field h-9 w-44 text-sm" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category"><option>All</option>{b.lines.map((l) => <option key={l.id}>{l.category}</option>)}</select><button className="btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />Log a cost</button></div>}>
        <div className="-mx-5 -mb-5"><RTable rows={costs.slice(0, 40)} empty="No costs in this category yet." columns={[
          { h: 'Date', cell: (c) => fmtDate(c.date, { day: 'numeric', month: 'short' }) },
          { h: 'Description', cell: (c) => <span><span className="font-medium">{c.note}</span><span className="block text-xs text-slate">{c.vendor}</span></span> },
          { h: 'Category', cell: (c) => c.category },
          { h: 'Type', cell: (c) => <Badge tone={c.type === 'Actual' ? 'ink' : 'grey'}>{c.type === 'Actual' ? 'Spent' : 'Committed'}</Badge> },
          { h: 'Amount (PKR)', right: true, num: true, cell: (c) => c.amount.toLocaleString('en-PK') },
        ]} /></div>
      </Section>
      {pos.length > 0 && <Section title="Purchase orders">
        <div className="-mx-5 -mb-5"><RTable rows={pos} columns={[
          { h: 'PO', cell: (x) => <span className="font-medium">{x.id}</span> },
          { h: 'Supplier and items', cell: (x) => <span>{x.supplier}<span className="block text-xs text-slate">{x.items}</span></span> },
          { h: 'Amount', right: true, num: true, cell: (x) => x.amount.toLocaleString('en-PK') },
          { h: 'Delivery', cell: (x) => fmtDate(x.deliveryDue, { day: 'numeric', month: 'short' }) },
          { h: 'Status', cell: (x) => <Badge tone={{ Ordered: 'blue', Delivered: 'green', Late: 'red' }[x.status]}>{x.status}</Badge> },
          { h: '', cell: (x) => x.status !== 'Delivered' && <button className="btn btn-outline btn-sm" onClick={() => { s.receivePO(x.id); s.toast(`${x.id} received. Cost moved from committed to spent.`) }}>Mark received</button> },
        ]} /></div>
      </Section>}
      <AddCost open={add} p={p} onClose={() => setAdd(false)} />
    </div>
  )
}

function AddCost({ open, p, onClose }) {
  const s = useBuild()
  const blank = () => ({ category: 'Materials', type: 'Actual', amount: '', note: '', vendor: '' })
  const [v, setV] = useState(blank)
  const [err, setErr] = useState({})
  if (!open) return null
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!(+v.amount > 0)) er.amount = 'Enter an amount in PKR.'
    if (!v.note.trim()) er.note = 'Describe the cost.'
    setErr(er); if (Object.keys(er).length) return
    s.addCost({ projectId: p.id, ...v, amount: +v.amount, note: v.note.trim(), vendor: v.vendor.trim() || '—' }); setV(blank()); onClose()
  }
  return (
    <Modal open onClose={onClose} title="Log a cost">
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category" id="ac-c"><select id="ac-c" className="field" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}>{COST_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Type" id="ac-t"><select id="ac-t" className="field" value={v.type} onChange={(e) => setV({ ...v, type: e.target.value })}><option value="Actual">Spent (paid)</option><option value="Committed">Committed (ordered)</option></select></Field>
        </div>
        <Field label="Amount (PKR)" id="ac-a" error={err.amount}><input id="ac-a" inputMode="numeric" className="field num" value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value.replace(/[^\d]/g, '') })} /></Field>
        <Field label="Description" id="ac-n" error={err.note}><input id="ac-n" className="field" value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} placeholder="For example: cement, 200 bags" /></Field>
        <Field label="Supplier or vendor" id="ac-v"><input id="ac-v" className="field" value={v.vendor} onChange={(e) => setV({ ...v, vendor: e.target.value })} /></Field>
        <div className="flex gap-2 justify-end"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark">Save cost</button></div>
      </form>
    </Modal>
  )
}
