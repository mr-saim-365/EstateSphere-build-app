import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Printer, Download, RotateCcw, MessageSquare, FileText, AlertTriangle, Star } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Title, Section, RTable, Badge, LogStatus, Empty, CoStatus, Health } from '../../components/kit'
import { Modal, Field } from '../../components/ui'
import { projectById, clientById, pendingApprovals, todayKey, diffDays, health, contractValue, budget, billingFor, subById } from '../../lib/calc'
import { PHASE_TEMPLATES } from '../../data/seed'
import { buildXlsx } from '../../lib/xlsx'
import { pkr, fmtDate, ago } from '../../lib/format'
import { LogView, LogActions } from './SiteWork'
import { SelectionCard, ApprovalCard } from './Decisions'

export function ApprovalsAll() {
  const s = useBuild()
  const nav = useNavigate()
  const pend = pendingApprovals(s)
  const [log, setLog] = useState(null)
  const cur = s.dailyLogs.find((l) => l.id === log)
  return (
    <div className="animate-rise space-y-6">
      <Title title="Approvals and selections" text="What needs your decision, and what is waiting with clients." />
      <Section title={`Daily logs to approve (${pend.logs.length})`}>{pend.logs.length ? <ul className="divide-y divide-line -mx-5">{pend.logs.map((l) => <li key={l.id}><button onClick={() => setLog(l.id)} className="w-full text-left px-5 py-3 hover:bg-mist/40"><span className="font-medium">{projectById(s, l.projectId).name}</span>, {fmtDate(l.date, { weekday: 'short', day: 'numeric', month: 'short' })}<span className="block text-sm text-slate line-clamp-1">{l.workDone}</span></button></li>)}</ul> : <p className="text-slate">All daily logs are approved.</p>}</Section>
      <Section title={`Change order drafts (${pend.cosDraft.length})`}>{pend.cosDraft.length ? <RTable rows={pend.cosDraft} onRow={(c) => nav(`/change-orders/${c.id}`)} columns={[{ h: 'Change order', cell: (c) => <span className="font-medium">{c.id}: {c.title}</span> }, { h: 'Project', cell: (c) => projectById(s, c.projectId).name }, { h: 'Cost', right: true, num: true, cell: (c) => pkr(c.costImpact, { compact: false }) }, { h: 'Raised by', cell: (c) => c.raisedBy }]} /> : <p className="text-slate">No drafts.</p>}</Section>
      {pend.selections.length > 0 && <div className="space-y-3"><h2 className="font-sans text-lg font-semibold">Client selections to approve ({pend.selections.length})</h2>{pend.selections.map((x) => <div key={x.id}><p className="text-sm text-slate mb-1">{projectById(s, x.projectId).name}</p><SelectionCard x={x} /></div>)}</div>}
      <Section title={`Waiting with clients (${pend.approvals.length + pend.cosClient.length})`}>
        <ul className="space-y-2">
          {pend.cosClient.map((c) => <li key={c.id} className="flex items-center justify-between gap-3"><Link to={`/change-orders/${c.id}`} className="hover:underline">{c.id}: {c.title}<span className="block text-sm text-slate">{clientById(s, projectById(s, c.projectId).clientId).name}, sent {ago(c.sentAt)}</span></Link><CoStatus s={c.status} /></li>)}
          {pend.approvals.map((a) => <li key={a.id} className="flex items-center justify-between gap-3"><Link to={`/projects/${a.projectId}/approvals`} className="hover:underline">{a.title}<span className="block text-sm text-slate">{clientById(s, projectById(s, a.projectId).clientId).name}, requested {ago(a.requestedAt)}</span></Link><Badge tone="amber">{a.type}</Badge></li>)}
          {!pend.approvals.length && !pend.cosClient.length && <li className="text-slate">Nothing waiting with clients.</li>}
        </ul>
      </Section>
      <Modal open={!!cur} onClose={() => setLog(null)} title="Daily log">{cur && <LogView l={cur} actions={<LogActions l={cur} onDone={() => setLog(null)} />} />}</Modal>
    </div>
  )
}

export function DailyLogsAll() {
  const s = useBuild()
  const [f, setF] = useState('All')
  const [p, setP] = useState('All')
  const [open, setOpen] = useState(null)
  const list = s.dailyLogs.filter((l) => (f === 'All' || l.status === f) && (p === 'All' || l.projectId === p)).sort((a, b) => b.date.localeCompare(a.date))
  const cur = s.dailyLogs.find((l) => l.id === open)
  return (
    <div className="animate-rise">
      <Title title="Daily logs" text="Site reports from every project. Approve them and choose what the client sees." />
      <div className="flex flex-wrap gap-2 mb-4">
        {['All', 'Submitted', 'Approved'].map((x) => <button key={x} className={clsx('chip', f === x && 'bg-ink text-white')} aria-pressed={f === x} onClick={() => setF(x)}>{x === 'Submitted' ? 'Waiting for approval' : x}</button>)}
        <select className="field h-8 w-auto text-sm" value={p} onChange={(e) => setP(e.target.value)} aria-label="Project"><option value="All">All projects</option>{s.projects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      </div>
      <RTable rows={list} onRow={(l) => setOpen(l.id)} empty="No logs match." columns={[
        { h: 'Date', cell: (l) => fmtDate(l.date, { weekday: 'short', day: 'numeric', month: 'short' }) },
        { h: 'Project', cell: (l) => projectById(s, l.projectId).name },
        { h: 'Work', cell: (l) => <span className="line-clamp-2">{l.workDone}</span> },
        { h: 'By', cell: (l) => l.author },
        { h: 'Status', cell: (l) => <LogStatus s={l.status} /> },
      ]} />
      <Modal open={!!cur} onClose={() => setOpen(null)} title="Daily log">{cur && <LogView l={cur} actions={<LogActions l={cur} onDone={() => setOpen(null)} />} />}</Modal>
    </div>
  )
}

export function Subcontractors() {
  const s = useBuild()
  const [add, setAdd] = useState(false)
  const [v, setV] = useState({ name: '', trade: '', contact: '', phone: '' })
  const t0 = todayKey()
  return (
    <div className="animate-rise space-y-6">
      <Title title="Subcontractors and suppliers" text="Work packages, payments, compliance documents and deliveries."><button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />Add subcontractor</button></Title>
      <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {s.subcontractors.map((x) => {
          const pk = s.packages.filter((p) => p.subId === x.id)
          return (
            <li key={x.id} className="card p-5">
              <div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-lg leading-snug">{x.name}</p><p className="text-sm text-slate">{x.trade}. {x.contact}, {x.phone}</p></div><span className="flex items-center gap-1 text-sm font-semibold"><Star className="h-4 w-4 fill-brass text-brass" />{x.rating}</span></div>
              <ul className="mt-3 space-y-1 text-sm">{x.compliance.map((c) => { const d = diffDays(t0, c.expiry); return <li key={c.name} className={clsx('flex justify-between gap-2', d < 0 ? 'text-bad font-semibold' : d <= 15 ? 'text-brass-dark font-medium' : '')}><span className="flex items-center gap-1">{d <= 15 && <AlertTriangle className="h-3.5 w-3.5" />}{c.name}</span><span>{d < 0 ? 'Expired' : 'Expires'} {fmtDate(c.expiry, { day: 'numeric', month: 'short', year: 'numeric' })}</span></li> })}{!x.compliance.length && <li className="text-slate">No compliance documents yet.</li>}</ul>
              {pk.length > 0 && <ul className="mt-3 space-y-2 border-t border-line pt-3">{pk.map((p) => <li key={p.id} className="text-sm"><Link to={`/projects/${p.projectId}/team`} className="font-medium hover:underline">{projectById(s, p.projectId).name}</Link><span className="block text-slate">{p.scope}</span><span className="num">{pkr(p.paid)} paid of {pkr(p.value)}</span> <Badge tone={{ 'In progress': 'blue', 'Not started': 'grey', Delayed: 'red' }[p.status]}>{p.status}</Badge></li>)}</ul>}
            </li>
          )
        })}
      </ul>
      <Section title="Deliveries and purchase orders">
        <div className="-mx-5 -mb-5"><RTable rows={s.purchaseOrders} columns={[
          { h: 'PO', cell: (x) => <span className="font-medium">{x.id}</span> }, { h: 'Project', cell: (x) => projectById(s, x.projectId).name }, { h: 'Supplier', cell: (x) => <span>{x.supplier}<span className="block text-xs text-slate">{x.items}</span></span> },
          { h: 'Amount', right: true, num: true, cell: (x) => x.amount.toLocaleString('en-PK') }, { h: 'Delivery', cell: (x) => fmtDate(x.deliveryDue, { day: 'numeric', month: 'short' }) }, { h: 'Status', cell: (x) => <Badge tone={{ Ordered: 'blue', Delivered: 'green', Late: 'red' }[x.status]}>{x.status}</Badge> },
        ]} /></div>
      </Section>
      <Modal open={add} onClose={() => setAdd(false)} title="Add subcontractor">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!v.name.trim() || !v.trade.trim()) return; s.addSub({ ...v, compliance: [] }); setV({ name: '', trade: '', contact: '', phone: '' }); setAdd(false) }}>
          <Field label="Company name" id="sb-n"><input id="sb-n" className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} required /></Field>
          <Field label="Trade" id="sb-t"><input id="sb-t" className="field" value={v.trade} onChange={(e) => setV({ ...v, trade: e.target.value })} required /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Contact" id="sb-c"><input id="sb-c" className="field" value={v.contact} onChange={(e) => setV({ ...v, contact: e.target.value })} /></Field><Field label="Phone" id="sb-p"><input id="sb-p" className="field" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /></Field></div>
          <button className="btn w-full bg-bld text-white hover:bg-bld-dark">Add</button>
        </form>
      </Modal>
    </div>
  )
}

export function MessagesAll() {
  const s = useBuild()
  const threads = s.projects.map((p) => ({ p, msgs: s.messages.filter((m) => m.projectId === p.id) })).filter((t) => t.msgs.length).sort((a, b) => b.msgs.at(-1).at.localeCompare(a.msgs.at(-1).at))
  return (
    <div className="animate-rise">
      <Title title="Client messages" text="Conversations with clients. The project assistant answers schedule and status questions first, then hands over to you." />
      {threads.length ? <ul className="card divide-y divide-line">{threads.map(({ p, msgs }) => { const last = msgs.at(-1); const needs = last.from === 'client'; return (
        <li key={p.id}><Link to={`/projects/${p.id}/messages`} className="flex items-start gap-3 px-5 py-4 hover:bg-mist/40">
          <span className={clsx('grid h-10 w-10 place-items-center rounded-full shrink-0', needs ? 'bg-bld text-white' : 'bg-mist text-slate')}><MessageSquare className="h-5 w-5" /></span>
          <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="font-semibold">{clientById(s, p.clientId).name}</span>{needs && <Badge tone="amber">Needs a reply</Badge>}</span><span className="block text-sm text-slate">{p.name}</span><span className="block text-[15px] truncate">{last.who}: {last.text}</span></span>
          <span className="text-xs text-slate shrink-0">{ago(last.at)}</span>
        </Link></li>) })}</ul> : <Empty title="No messages yet" />}
    </div>
  )
}

export function Reports() {
  const s = useBuild()
  const active = s.projects.filter((p) => p.status === 'Active')
  const exportAll = () => {
    const rows = active.map((p) => { const h = health(s, p); const b = budget(s, p.id); const bl = billingFor(s, p.id); return [p.code, p.name, clientById(s, p.clientId).name, h.label, h.sc.progress, h.sc.slip, contractValue(s, p), b.budget, b.forecast, Math.round(b.pct * 10) / 10, bl.paid, s.changeOrders.filter((c) => c.projectId === p.id && c.status === 'Approved').length] })
    const blob = buildXlsx({ sheetName: 'Portfolio', columns: [{ header: 'Code' }, { header: 'Project', width: 34 }, { header: 'Client', width: 28 }, { header: 'Health', width: 12 }, { header: 'Progress %', type: 'number' }, { header: 'Schedule slip (days)', type: 'number', width: 18 }, { header: 'Contract (PKR)', type: 'number', width: 16 }, { header: 'Budget (PKR)', type: 'number', width: 16 }, { header: 'Forecast cost (PKR)', type: 'number', width: 18 }, { header: 'Budget variance %', type: 'number', width: 16 }, { header: 'Paid by client (PKR)', type: 'number', width: 18 }, { header: 'Approved changes', type: 'number', width: 16 }], rows })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'estatesphere-build-portfolio.xlsx'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const R = [['weekly', 'Weekly client progress report', 'Progress, photos, what is next and what is needed from the client.'], ['budget', 'Budget report', 'Budget versus actual by category, committed costs and billing.'], ['co-log', 'Change order log', 'Every change with cost, time and who approved it.'], ['schedule', 'Schedule report', 'Phases and tasks, planned against forecast, with delays.']]
  return (
    <div className="animate-rise space-y-6">
      <Title title="Reports" text="Ready-to-share reports for each project. Open one and print or save it as a PDF."><button className="btn btn-outline" onClick={exportAll}><Download className="h-4 w-4" />Portfolio to Excel</button></Title>
      {active.map((p) => (
        <Section key={p.id} title={<span className="flex items-center gap-2">{p.name} <Health h={health(s, p).label} /></span>}>
          <ul className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">{R.map(([k, t, d]) => <li key={k}><Link to={`/print/${k}/${p.id}`} className="block h-full rounded-xl border border-line p-4 hover:border-ink/40 hover:shadow-lift"><FileText className="h-5 w-5 text-bld" /><p className="mt-2 font-semibold">{t}</p><p className="text-sm text-slate">{d}</p><p className="mt-2 text-sm font-medium text-bld flex items-center gap-1"><Printer className="h-4 w-4" />Open</p></Link></li>)}</ul>
        </Section>
      ))}
    </div>
  )
}

export function Settings() {
  const s = useBuild()
  const [v, setV] = useState(s.settings)
  const [reset, setReset] = useState(false)
  return (
    <div className="animate-rise space-y-6 max-w-4xl">
      <Title title="Settings" text="Company details, alert levels and sharing defaults." />
      <Section title="Company profile">
        <form className="grid sm:grid-cols-2 gap-4" onSubmit={(e) => { e.preventDefault(); s.updateSettings({ ...v, budgetWarnPct: +v.budgetWarnPct || 10 }) }}>
          <Field label="Company name" id="st-n"><input id="st-n" className="field" value={v.companyName} onChange={(e) => setV({ ...v, companyName: e.target.value })} /></Field>
          <Field label="Phone" id="st-p"><input id="st-p" className="field" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /></Field>
          <div className="sm:col-span-2"><Field label="Address" id="st-a"><input id="st-a" className="field" value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} /></Field></div>
          <Field label="Email" id="st-e"><input id="st-e" className="field" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
          <Field label="Working hours" id="st-h"><input id="st-h" className="field" value={v.hours} onChange={(e) => setV({ ...v, hours: e.target.value })} /></Field>
          <Field label="Budget warning level (%)" id="st-w" hint="Categories over this are flagged and the risk watcher alerts you."><input id="st-w" inputMode="numeric" className="field num" value={v.budgetWarnPct} onChange={(e) => setV({ ...v, budgetWarnPct: e.target.value.replace(/[^\d]/g, '') })} /></Field>
          <Field label="Email signature" id="st-sig"><textarea id="st-sig" rows={2} className="field" value={v.signature} onChange={(e) => setV({ ...v, signature: e.target.value })} /></Field>
          <div className="sm:col-span-2 flex justify-end"><button className="btn bg-bld text-white hover:bg-bld-dark">Save settings</button></div>
        </form>
      </Section>
      <Section title="Phase templates"><ul className="grid sm:grid-cols-2 gap-3">{Object.entries(PHASE_TEMPLATES).map(([k, ph]) => <li key={k} className="rounded-xl border border-line p-3"><p className="font-semibold">{k}</p><p className="text-sm text-slate">{ph.join(' → ')}</p></li>)}</ul></Section>
      <Section title="Connections"><ul className="grid sm:grid-cols-3 gap-3">{['Accounting software', 'Email and calendar', 'WhatsApp-style messaging'].map((x) => <li key={x} className="rounded-xl border border-line p-3"><p className="font-medium">{x}</p><p className="text-sm text-slate">Coming soon</p><button className="btn btn-outline btn-sm mt-2" onClick={() => s.toast(`${x} connection is coming soon.`)}>Connect</button></li>)}</ul></Section>
      <Section title="Sample data"><p className="text-[15px]">Put every project, cost and approval back to the starting state. Useful before a client demo.</p><button className="btn btn-outline mt-3" onClick={() => setReset(true)}><RotateCcw className="h-4 w-4" />Reset sample data</button></Section>
      <Modal open={reset} onClose={() => setReset(false)} title="Reset the sample data?"><p className="text-[15px]">All changes made in this browser will be lost.</p><div className="mt-5 flex gap-2"><button className="btn btn-outline flex-1" onClick={() => setReset(false)}>Cancel</button><button className="btn btn-primary flex-1" onClick={() => { s.resetDemo(); setReset(false); setV(useBuild.getState().settings) }}>Reset</button></div></Modal>
    </div>
  )
}
