import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Plus, Sparkles, Send, Printer, Paperclip, ArrowLeft, Check } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Section, Badge, RTable, CoStatus, ApprovalStatus, SelStatus, AiBox, Empty, Title, Timeline } from '../../components/kit'
import { Modal, Field } from '../../components/ui'
import { OptionVisual } from '../../components/media'
import { projectById, clientById, contractValue, selectionImpact, schedule, todayKey, addDays } from '../../lib/calc'
import { changeOrderAssist } from '../../lib/ai'
import { COST_CATEGORIES } from '../../data/seed'
import { pkr, fmtDate, fmtDateTime } from '../../lib/format'

// ---------------- selections (BLD-06)
export function SelectionCard({ x, client, onChoose }) {
  const s = useBuild()
  const impact = selectionImpact(x)
  const locked = x.status === 'Approved'
  return (
    <article id={x.id} className="card p-5 scroll-mt-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="font-sans text-lg font-semibold">{x.name}</h3><p className="text-sm text-slate">{x.area}. Allowance {pkr(x.allowance, { compact: false })}. {x.status === 'Pending' ? <>Choose by <span className="font-medium text-ink">{fmtDate(x.deadline, { weekday: 'short', day: 'numeric', month: 'short' })}</span>.</> : `Decided by ${x.decidedBy}, ${fmtDate(x.decidedAt, { day: 'numeric', month: 'short' })}.`}</p></div>
        <SelStatus s={x.status} />
      </div>
      <ul className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {x.options.map((o) => {
          const chosen = x.chosenId === o.id
          const diff = o.price - x.allowance
          return (
            <li key={o.id} className={clsx('rounded-xl border overflow-hidden flex flex-col', chosen ? 'border-bld ring-2 ring-bld/30' : 'border-line')}>
              <div className="relative aspect-[4/3] bg-mist"><OptionVisual o={o} />{chosen && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-bld px-2 py-1 text-xs font-semibold text-white"><Check className="h-3.5 w-3.5" />{x.status === 'Approved' ? 'Confirmed' : 'Chosen'}</span>}</div>
              <div className="p-3 flex-1 flex flex-col">
                <p className="font-semibold leading-snug">{o.name}</p>
                <p className="text-sm text-slate mt-0.5 flex-1">{o.desc}</p>
                <p className="num mt-2 font-semibold">{pkr(o.price, { compact: false })}</p>
                <p className={clsx('text-sm num', diff > 0 ? 'text-brass-dark' : diff < 0 ? 'text-ok' : 'text-slate')}>{diff > 0 ? `${pkr(diff, { compact: false })} over allowance` : diff < 0 ? `${pkr(-diff, { compact: false })} under allowance` : 'Matches the allowance'}</p>
                {client && !locked && <button className={clsx('btn btn-sm mt-3', chosen ? 'btn-outline' : 'bg-bld text-white hover:bg-bld-dark')} disabled={chosen} onClick={() => onChoose(o)}>{chosen ? 'Your choice' : 'Choose this'}</button>}
              </div>
            </li>
          )
        })}
      </ul>
      {x.chosenId && <p className="mt-3 text-[15px]">Budget impact: <span className={clsx('num font-semibold', impact > 0 ? 'text-brass-dark' : 'text-ok')}>{impact > 0 ? '+' : impact < 0 ? '−' : ''}{pkr(Math.abs(impact), { compact: false })}</span> against the allowance.</p>}
      {!client && x.status === 'Chosen' && <div className="mt-3 flex flex-wrap gap-2"><button className="btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => s.approveSelection(x.id)}>Approve and order</button><button className="btn btn-sm btn-outline" onClick={() => { s.reopenSelection(x.id); s.toast('Selection reopened for the client.') }}>Ask the client to choose again</button></div>}
    </article>
  )
}

export function ProjectSelections({ p }) {
  const s = useBuild()
  const [add, setAdd] = useState(false)
  const list = s.selections.filter((x) => x.projectId === p.id)
  const impact = list.reduce((a, x) => a + selectionImpact(x), 0)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3"><p className="text-[15px]">{list.filter((x) => x.status === 'Pending').length} waiting for the client, {list.filter((x) => x.status === 'Chosen').length} to approve. Net effect on budget: <span className={clsx('num font-semibold', impact > 0 ? 'text-brass-dark' : 'text-ok')}>{impact >= 0 ? '+' : '−'}{pkr(Math.abs(impact), { compact: false })}</span></p><button className="ml-auto btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />New selection</button></div>
      {list.length ? list.map((x) => <SelectionCard key={x.id} x={x} />) : <Empty title="No selections yet" text="Set up finishes for the client to choose, with prices and deadlines." />}
      <AddSelection open={add} p={p} onClose={() => setAdd(false)} />
    </div>
  )
}

function AddSelection({ open, p, onClose }) {
  const s = useBuild()
  const SW = ['marble', 'tile', 'oak', 'white', 'sand', 'quartzWhite', 'quartzGrey', 'granite', 'sage']
  const blank = () => ({ name: '', area: '', allowance: '', deadline: addDays(todayKey(), 10), options: [{ name: '', price: '', desc: '', swatch: 'tile' }, { name: '', price: '', desc: '', swatch: 'oak' }] })
  const [v, setV] = useState(blank)
  const [err, setErr] = useState('')
  if (!open) return null
  const setO = (i, k, val) => setV({ ...v, options: v.options.map((o, j) => (j === i ? { ...o, [k]: val } : o)) })
  const submit = (e) => {
    e.preventDefault()
    const opts = v.options.filter((o) => o.name.trim() && +o.price > 0)
    if (!v.name.trim() || !(+v.allowance > 0) || opts.length < 2) return setErr('Add a name, an allowance and at least two options with prices.')
    s.addSelection({ projectId: p.id, name: v.name.trim(), area: v.area.trim() || 'Whole project', allowance: +v.allowance, deadline: v.deadline, options: opts.map((o, i) => ({ id: `o${i + 1}`, name: o.name.trim(), price: +o.price, desc: o.desc.trim(), swatch: o.swatch })) })
    setV(blank()); onClose()
  }
  return (
    <Modal open onClose={onClose} title="New selection" wide>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="What is being chosen" id="as-n"><input id="as-n" className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="For example: bedroom flooring" /></Field>
          <Field label="Area" id="as-a"><input id="as-a" className="field" value={v.area} onChange={(e) => setV({ ...v, area: e.target.value })} /></Field>
          <Field label="Allowance (PKR)" id="as-al"><input id="as-al" inputMode="numeric" className="field num" value={v.allowance} onChange={(e) => setV({ ...v, allowance: e.target.value.replace(/[^\d]/g, '') })} /></Field>
          <Field label="Deadline for the client" id="as-d"><input id="as-d" type="date" className="field" value={v.deadline} onChange={(e) => setV({ ...v, deadline: e.target.value })} /></Field>
        </div>
        {v.options.map((o, i) => (
          <fieldset key={i} className="rounded-xl border border-line p-3 grid sm:grid-cols-[1fr_160px_140px] gap-3">
            <legend className="px-1 text-sm font-medium">Option {i + 1}</legend>
            <input className="field" aria-label={`Option ${i + 1} name`} placeholder="Name" value={o.name} onChange={(e) => setO(i, 'name', e.target.value)} />
            <input className="field num" aria-label={`Option ${i + 1} price`} placeholder="Price PKR" inputMode="numeric" value={o.price} onChange={(e) => setO(i, 'price', e.target.value.replace(/[^\d]/g, ''))} />
            <select className="field" aria-label={`Option ${i + 1} sample`} value={o.swatch} onChange={(e) => setO(i, 'swatch', e.target.value)}>{SW.map((x) => <option key={x}>{x}</option>)}</select>
            <input className="field sm:col-span-3" aria-label={`Option ${i + 1} description`} placeholder="Short description" value={o.desc} onChange={(e) => setO(i, 'desc', e.target.value)} />
          </fieldset>
        ))}
        {v.options.length < 4 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setV({ ...v, options: [...v.options, { name: '', price: '', desc: '', swatch: 'white' }] })}><Plus className="h-4 w-4" />Add option</button>}
        {err && <p className="text-sm text-bad" role="alert">{err}</p>}
        <div className="flex gap-2 justify-end"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark">Send to client</button></div>
      </form>
    </Modal>
  )
}

// ---------------- approvals (BLD-07)
export function ApprovalCard({ a, client }) {
  const s = useBuild()
  const [msg, setMsg] = useState('')
  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><Badge tone="grey">{a.type}</Badge><h3 className="mt-1.5 font-sans text-lg font-semibold">{a.title}</h3><p className="text-sm text-slate">Requested by {a.requestedBy}, {fmtDateTime(a.requestedAt)}</p></div><ApprovalStatus s={a.status} /></div>
      <p className="mt-3 text-[15px] leading-relaxed">{a.description}</p>
      {a.amount && <p className="mt-2 num font-semibold">{pkr(a.amount, { compact: false })}</p>}
      {a.attachments?.length > 0 && <ul className="mt-2 flex flex-wrap gap-2">{a.attachments.map((f) => <li key={f} className="chip h-7 text-xs"><Paperclip className="h-3.5 w-3.5" />{f}</li>)}</ul>}
      {a.comments.length > 0 && <ul className="mt-4 space-y-2 border-t border-line pt-3">{a.comments.map((c, i) => <li key={i} className="text-[15px]"><span className="font-semibold">{c.who}</span> <span className="text-xs text-slate">{fmtDateTime(c.at)}</span><p>{c.text}</p></li>)}</ul>}
      {a.status !== 'Pending' && <p className="mt-3 text-sm rounded-lg bg-mist/70 px-3 py-2">{a.status} by <span className="font-semibold">{a.decidedBy}</span> on {fmtDateTime(a.decidedAt)}. This record cannot be changed.</p>}
      {a.status === 'Pending' && (
        <div className="mt-4 space-y-2">
          <label htmlFor={`c-${a.id}`} className="sr-only">Comment or question</label>
          <textarea id={`c-${a.id}`} className="field" rows={2} placeholder={client ? 'Ask a question or add a note (optional)' : 'Reply to the client'} value={msg} onChange={(e) => setMsg(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            {client ? <>
              <button className="btn bg-ok text-white hover:bg-ok/90" onClick={() => { s.decideApproval(a.id, 'Approved', msg.trim()); setMsg('') }}>Approve</button>
              <button className="btn btn-outline" onClick={() => { if (!msg.trim()) return s.toast('Please add a short reason before rejecting.', 'warn'); s.decideApproval(a.id, 'Rejected', msg.trim()); setMsg('') }}>Reject</button>
            </> : null}
            <button className="btn btn-ghost" disabled={!msg.trim()} onClick={() => { s.commentApproval(a.id, msg.trim()); setMsg(''); s.toast('Comment added.') }}>{client ? 'Ask a question' : 'Send reply'}</button>
          </div>
        </div>
      )}
    </article>
  )
}

export function ProjectApprovals({ p }) {
  const s = useBuild()
  const [add, setAdd] = useState(false)
  const list = s.approvals.filter((a) => a.projectId === p.id)
  return (
    <div className="space-y-4">
      <div className="flex items-center"><p className="text-[15px]">{list.filter((a) => a.status === 'Pending').length} waiting for the client.</p><button className="ml-auto btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />Request approval</button></div>
      {list.length ? list.map((a) => <ApprovalCard key={a.id} a={a} />) : <Empty title="No approvals yet" />}
      <RequestApproval open={add} p={p} onClose={() => setAdd(false)} />
    </div>
  )
}
function RequestApproval({ open, p, onClose }) {
  const s = useBuild()
  const [v, setV] = useState({ type: 'Design', title: '', description: '', amount: '', file: '' })
  const [err, setErr] = useState('')
  if (!open) return null
  const submit = (e) => {
    e.preventDefault()
    if (!v.title.trim() || !v.description.trim()) return setErr('Add a title and the details the client needs.')
    s.requestApproval({ projectId: p.id, type: v.type, title: v.title.trim(), description: v.description.trim(), amount: +v.amount || null, attachments: v.file ? [v.file] : [] })
    setV({ type: 'Design', title: '', description: '', amount: '', file: '' }); onClose()
  }
  return (
    <Modal open onClose={onClose} title="Request an approval">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Type" id="ra-t"><select id="ra-t" className="field" value={v.type} onChange={(e) => setV({ ...v, type: e.target.value })}>{['Design', 'Material', 'Payment milestone', 'Drawing'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Title" id="ra-ti"><input id="ra-ti" className="field" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></Field>
        <Field label="Details" id="ra-d"><textarea id="ra-d" rows={4} className="field" value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} /></Field>
        {v.type === 'Payment milestone' && <Field label="Amount (PKR)" id="ra-a"><input id="ra-a" inputMode="numeric" className="field num" value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value.replace(/[^\d]/g, '') })} /></Field>}
        <Field label="Attachment (optional)" id="ra-f"><input id="ra-f" type="file" className="field pt-2" onChange={(e) => setV({ ...v, file: e.target.files[0]?.name || '' })} /></Field>
        {err && <p className="text-sm text-bad" role="alert">{err}</p>}
        <div className="flex gap-2 justify-end"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark">Send to client</button></div>
      </form>
    </Modal>
  )
}

// ---------------- change orders (BLD-08)
const coCols = (s, showProject) => [
  { h: 'Change order', cell: (c) => <span><span className="font-semibold">{c.id}</span><span className="block text-sm">{c.title}</span></span> },
  ...(showProject ? [{ h: 'Project', cell: (c) => projectById(s, c.projectId)?.name }] : []),
  { h: 'Cost', right: true, num: true, cell: (c) => `${c.costImpact >= 0 ? '+' : ''}${c.costImpact.toLocaleString('en-PK')}` },
  { h: 'Time', cell: (c) => (c.daysImpact ? `+${c.daysImpact} days` : 'None') },
  { h: 'Raised', cell: (c) => <span>{fmtDate(c.createdAt, { day: 'numeric', month: 'short' })}<span className="block text-xs text-slate">{c.raisedBy}</span></span> },
  { h: 'Status', cell: (c) => <CoStatus s={c.status} /> },
]
export function ProjectChangeOrders({ p }) {
  const s = useBuild()
  const nav = useNavigate()
  const [form, setForm] = useState(false)
  const list = s.changeOrders.filter((c) => c.projectId === p.id)
  const approved = list.filter((c) => c.status === 'Approved')
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-[15px]">Original contract {pkr(p.contractOriginal, { compact: false })}. {approved.length} approved change{approved.length === 1 ? '' : 's'}: <span className="num font-semibold">+{pkr(approved.reduce((a, c) => a + c.costImpact, 0), { compact: false })}</span>, +{approved.reduce((a, c) => a + c.daysImpact, 0)} days. Current contract <span className="num font-semibold">{pkr(contractValue(s, p), { compact: false })}</span>.</p>
        <div className="ml-auto flex gap-2"><Link to={`/print/co-log/${p.id}`} className="btn btn-outline btn-sm"><Printer className="h-4 w-4" />Change log PDF</Link><button className="btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setForm(true)}><Plus className="h-4 w-4" />New change order</button></div>
      </div>
      <RTable rows={list} onRow={(c) => nav(`/change-orders/${c.id}`)} columns={coCols(s)} empty="No change orders on this project." />
      <ChangeOrderForm open={form} projectId={p.id} onClose={() => setForm(false)} onSaved={(id) => nav(`/change-orders/${id}`)} />
    </div>
  )
}

export function ChangeOrdersAll() {
  const s = useBuild()
  const nav = useNavigate()
  const [f, setF] = useState('All')
  const [form, setForm] = useState(false)
  const list = s.changeOrders.filter((c) => f === 'All' || c.status === f).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <div className="animate-rise">
      <Title title="Change orders" text="Every change to scope, price or time, with who approved it and when."><button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => setForm(true)}><Plus className="h-4 w-4" />New change order</button></Title>
      <div className="flex flex-wrap gap-2 mb-4">{['All', 'Draft', 'Sent', 'Approved', 'Rejected'].map((x) => <button key={x} className={clsx('chip', f === x && 'bg-ink text-white')} aria-pressed={f === x} onClick={() => setF(x)}>{x === 'Sent' ? 'Waiting for client' : x} <span className="num opacity-70">{x === 'All' ? s.changeOrders.length : s.changeOrders.filter((c) => c.status === x).length}</span></button>)}</div>
      <RTable rows={list} onRow={(c) => nav(`/change-orders/${c.id}`)} columns={coCols(s, true)} empty="No change orders with this status." />
      <ChangeOrderForm open={form} onClose={() => setForm(false)} onSaved={(id) => nav(`/change-orders/${id}`)} />
    </div>
  )
}

/** Create or edit a change order, with the AI change order assistant (AI-B2). Used by managers and the site team. */
export function ChangeOrderForm({ open, projectId, existing, onClose, onSaved, site = false }) {
  const s = useBuild()
  const projects = s.projects.filter((p) => p.status === 'Active')
  const blank = () => existing ? { ...existing, costImpact: String(existing.costImpact), daysImpact: String(existing.daysImpact) } : { projectId: projectId || projects[0].id, request: '', title: '', reason: 'Client request', description: '', category: 'Finishes', costImpact: '', daysImpact: '0', taskId: '', clientSummary: '' }
  const [v, setV] = useState(blank)
  const [ai, setAi] = useState(null)
  const [err, setErr] = useState('')
  const sc = useMemo(() => schedule(s, v.projectId), [s, v.projectId])
  if (!open) return null
  const draft = () => {
    const r = changeOrderAssist(s, v.projectId, v.request || v.title || v.description)
    setAi(r)
    if (r.found) setV({ ...v, title: r.title, description: r.description, category: r.category, costImpact: String(r.cost), daysImpact: String(r.days), taskId: r.taskId || '', clientSummary: r.clientSummary })
  }
  const save = (send) => {
    if (!v.title.trim() || !v.description.trim()) return setErr('Add a title and a description.')
    if (!site && v.costImpact === '') return setErr('Enter the cost impact (0 if none).')
    const data = { projectId: v.projectId, title: v.title.trim(), reason: v.reason, description: v.description.trim(), category: v.category, costImpact: +v.costImpact || 0, daysImpact: +v.daysImpact || 0, taskId: v.taskId || null, clientSummary: v.clientSummary.trim() || null, ...(existing ? { id: existing.id } : {}) }
    const id = s.saveChangeOrder(data)
    if (send) s.sendChangeOrder(id); else s.toast(site ? 'Change request sent to the project manager.' : 'Saved as a draft.')
    setV(blank()); setAi(null); onClose(); onSaved?.(id)
  }
  return (
    <Modal open onClose={onClose} title={existing ? `Edit ${existing.id}` : site ? 'Raise a change request' : 'New change order'} wide>
      <div className="space-y-4">
        {!projectId && !existing && <Field label="Project" id="co-p"><select id="co-p" className="field" value={v.projectId} onChange={(e) => setV({ ...v, projectId: e.target.value })}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>}
        {!existing && (
          <div className="rounded-xl border border-brass/30 bg-brass/8 p-4">
            <label htmlFor="co-req" className="label flex items-center gap-2">Describe the change in your own words <span className="rounded-md bg-brass/15 text-brass-dark px-1.5 h-5 text-[11px] font-bold inline-flex items-center">AI</span></label>
            <div className="flex flex-col sm:flex-row gap-2"><input id="co-req" className="field" value={v.request} onChange={(e) => setV({ ...v, request: e.target.value })} placeholder="For example: add a window in the guest bedroom" /><button type="button" className="btn btn-tour shrink-0" onClick={draft} disabled={!v.request.trim()}><Sparkles className="h-4 w-4" />Draft it</button></div>
            {ai && <p className={clsx('mt-2 text-sm', ai.found ? 'text-ink' : 'text-bad')}>{ai.found ? `Drafted from ${ai.basis}. ${site ? 'The manager confirms the numbers.' : 'Check the numbers before sending.'}` : ai.message}</p>}
          </div>
        )}
        <div className="grid sm:grid-cols-[1fr_200px] gap-3">
          <Field label="Title" id="co-t"><input id="co-t" className="field" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></Field>
          <Field label="Reason" id="co-r"><select id="co-r" className="field" value={v.reason} onChange={(e) => setV({ ...v, reason: e.target.value })}>{['Client request', 'Site condition', 'Design improvement', 'Regulation', 'Error or omission'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        </div>
        <Field label="Description and scope" id="co-d"><textarea id="co-d" rows={3} className="field" value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} /></Field>
        <div className="grid sm:grid-cols-4 gap-3">
          <Field label="Cost category" id="co-c"><select id="co-c" className="field" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}>{COST_CATEGORIES.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Cost impact (PKR)" id="co-cost"><input id="co-cost" inputMode="numeric" className="field num" value={v.costImpact} onChange={(e) => setV({ ...v, costImpact: e.target.value.replace(/[^\d-]/g, '') })} /></Field>
          <Field label="Time impact (days)" id="co-days"><input id="co-days" inputMode="numeric" className="field num" value={v.daysImpact} onChange={(e) => setV({ ...v, daysImpact: e.target.value.replace(/[^\d]/g, '') })} /></Field>
          <Field label="Affects task" id="co-task"><select id="co-task" className="field" value={v.taskId || ''} onChange={(e) => setV({ ...v, taskId: e.target.value })}><option value="">General</option>{sc.tasks.filter((t) => t.progress < 100).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
        </div>
        {!site && <Field label="Plain-language summary for the client" id="co-sum" hint="Shown at the top of the client's approval screen."><textarea id="co-sum" rows={2} className="field" value={v.clientSummary || ''} onChange={(e) => setV({ ...v, clientSummary: e.target.value })} /></Field>}
        {err && <p className="text-sm text-bad" role="alert">{err}</p>}
        <div className="flex flex-wrap gap-2 justify-end">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          {site ? <button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => save(false)}><Send className="h-4 w-4" />Send to manager</button> : <>
            <button className="btn btn-outline" onClick={() => save(false)}>Save draft</button>
            <button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => save(true)}><Send className="h-4 w-4" />Save and send to client</button>
          </>}
        </div>
      </div>
    </Modal>
  )
}

export function ChangeOrderPage() {
  const { id } = useParams()
  const s = useBuild()
  const [edit, setEdit] = useState(false)
  const [msg, setMsg] = useState('')
  const c = s.changeOrders.find((x) => x.id === id)
  if (!c) return <Empty title="Change order not found" action={<Link to="/change-orders" className="btn btn-outline">All change orders</Link>} />
  const p = projectById(s, c.projectId)
  const cv = contractValue(s, p)
  const sc = schedule(s, p.id)
  const task = sc.tasks.find((t) => t.id === c.taskId)
  const timeline = [{ at: c.createdAt, who: c.raisedBy, text: `Raised as a draft (${c.reason.toLowerCase()})` }, ...(c.sentAt ? [{ at: c.sentAt, who: 'Project team', text: 'Sent to the client for approval' }] : []), ...c.comments.map((x) => ({ at: x.at, who: x.who, text: `Comment: ${x.text}` })), ...(c.decidedAt ? [{ at: c.decidedAt, who: c.decidedBy, text: `${c.status} by the client${c.status === 'Approved' ? '. Contract value, budget and schedule updated.' : ''}` }] : [])].sort((a, b) => a.at.localeCompare(b.at))
  return (
    <div className="animate-rise max-w-4xl">
      <Link to={`/projects/${p.id}/change-orders`} className="inline-flex items-center gap-1 text-sm text-slate hover:text-ink mb-3"><ArrowLeft className="h-4 w-4" />{p.name}</Link>
      <Title title={`${c.id}: ${c.title}`} text={`${p.name}. ${c.reason}. Raised by ${c.raisedBy}, ${fmtDateTime(c.createdAt)}.`}>
        <CoStatus s={c.status} />
      </Title>
      <div className="grid md:grid-cols-[1.3fr_1fr] gap-6 items-start">
        <div className="space-y-6">
          <Section title="Scope"><p className="text-[15px] leading-relaxed">{c.description}</p><p className="mt-2 text-sm text-slate">Cost category: {c.category}{task ? `. Affects: ${task.name}.` : '.'}</p></Section>
          {c.clientSummary && <AiBox title="Summary for the client"><p className="text-[15px]">{c.clientSummary}</p></AiBox>}
          <Section title="Comments">
            {c.comments.length ? <ul className="space-y-2 mb-3">{c.comments.map((x, i) => <li key={i} className="text-[15px]"><span className="font-semibold">{x.who}</span> <span className="text-xs text-slate">{fmtDateTime(x.at)}</span><p>{x.text}</p></li>)}</ul> : <p className="text-slate mb-3">No comments yet.</p>}
            <div className="flex gap-2"><label htmlFor="co-msg" className="sr-only">Comment</label><input id="co-msg" className="field" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Add a comment for the client" /><button className="btn btn-outline" disabled={!msg.trim()} onClick={() => { s.commentChangeOrder(c.id, msg.trim()); setMsg('') }}>Send</button></div>
          </Section>
        </div>
        <div className="space-y-6">
          <Section title="Impact">
            <dl className="space-y-3 text-[15px]">
              <div className="flex justify-between gap-3"><dt className="text-slate">Cost</dt><dd className="num font-semibold">+{pkr(c.costImpact, { compact: false })}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate">Time</dt><dd className="font-semibold">{c.daysImpact ? `+${c.daysImpact} days` : 'No change'}</dd></div>
              <div className="flex justify-between gap-3 border-t border-line pt-3"><dt className="text-slate">Contract {c.status === 'Approved' ? 'now' : 'today'}</dt><dd className="num">{pkr(cv, { compact: false })}</dd></div>
              {c.status !== 'Approved' && c.status !== 'Rejected' && <div className="flex justify-between gap-3"><dt className="text-slate">If approved</dt><dd className="num font-semibold">{pkr(cv + c.costImpact, { compact: false })}</dd></div>}
              <div className="flex justify-between gap-3"><dt className="text-slate">Handover forecast</dt><dd>{fmtDate(sc.forecastEnd)}</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {c.status === 'Draft' && <><button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => s.sendChangeOrder(c.id)}><Send className="h-4 w-4" />Send to client</button><button className="btn btn-outline" onClick={() => setEdit(true)}>Edit numbers</button></>}
              {c.status === 'Sent' && <p className="text-sm text-slate">Waiting for {clientById(s, p.clientId).name} to approve in the client portal.</p>}
              {c.status === 'Approved' && <p className="text-sm rounded-lg bg-ok/10 text-ok px-3 py-2">Approved by {c.decidedBy}, {fmtDateTime(c.decidedAt)}. Logged in the change log.</p>}
              {c.status === 'Rejected' && <p className="text-sm rounded-lg bg-bad/10 text-bad px-3 py-2">Rejected by {c.decidedBy}, {fmtDateTime(c.decidedAt)}.</p>}
            </div>
          </Section>
          <Section title="History"><Timeline items={timeline} /></Section>
        </div>
      </div>
      <ChangeOrderForm open={edit} existing={c} onClose={() => setEdit(false)} />
    </div>
  )
}
