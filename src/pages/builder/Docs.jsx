import { useRef, useState } from 'react'
import { Upload, FileText, Eye, EyeOff, History, Trash2, Sparkles, Send, Plus, AlertTriangle } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Section, Badge, Empty, AiBox, RTable } from '../../components/kit'
import { Modal, Field, Avatar } from '../../components/ui'
import { todayKey, diffDays, docExpiring, userById, subById, clientById } from '../../lib/calc'
import { progressUpdate } from '../../lib/ai'
import { fmtDate, fmtDateTime, ago } from '../../lib/format'

// ---------------- documents (BLD-13)
export function DocList({ docs, editable }) {
  const s = useBuild()
  const [hist, setHist] = useState(null)
  const cats = ['Drawing', 'Permit', 'Contract', 'Report', 'Other']
  if (!docs.length) return <Empty icon={FileText} title="No documents yet" />
  const cur = docs.find((d) => d.id === hist)
  return (
    <div className="space-y-5">
      {cats.filter((c) => docs.some((d) => d.category === c)).map((c) => (
        <section key={c}>
          <h3 className="font-sans text-sm font-semibold text-slate uppercase tracking-wide mb-2">{c === 'Other' ? 'Other' : `${c}s`}</h3>
          <ul className="card divide-y divide-line">
            {docs.filter((d) => d.category === c).map((d) => {
              const exp = docExpiring(d, 30)
              const left = d.expiry ? diffDays(todayKey(), d.expiry) : null
              return (
                <li key={d.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-bld-light text-bld shrink-0"><FileText className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{d.name}</p>
                    <p className="text-sm text-slate">Version {d.version}, {d.size}, {fmtDate(d.uploadedAt, { day: 'numeric', month: 'short', year: 'numeric' })} by {d.by}{d.expiry && <span className={clsx(exp && 'text-bad font-medium')}>. {left < 0 ? 'Expired' : 'Expires'} {fmtDate(d.expiry, { day: 'numeric', month: 'short', year: 'numeric' })}</span>}</p>
                  </div>
                  {exp && <Badge tone="red"><AlertTriangle className="h-3 w-3" />{left < 0 ? 'Expired' : `${left} days left`}</Badge>}
                  <div className="flex items-center gap-1">
                    <button className="btn btn-ghost btn-sm" onClick={() => s.toast(`${d.name} opened in the viewer (demo file).`)}>Open</button>
                    {d.history.length > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setHist(d.id)} aria-label={`Version history of ${d.name}`}><History className="h-4 w-4" /></button>}
                    {editable && <button className={clsx('grid h-9 w-9 place-items-center rounded-md', d.clientVisible ? 'text-ok hover:bg-ok/10' : 'text-slate hover:bg-mist')} onClick={() => { s.updateDoc(d.id, { clientVisible: !d.clientVisible }); s.toast(d.clientVisible ? 'Hidden from the client.' : 'Shared with the client.') }} aria-label={d.clientVisible ? 'Client can see this. Hide' : 'Internal. Share with client'} title={d.clientVisible ? 'Client can see this' : 'Internal only'}>{d.clientVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>}
                    {editable && <button className="grid h-9 w-9 place-items-center rounded-md text-slate hover:text-bad hover:bg-bad/10" onClick={() => { s.deleteDoc(d.id); s.toast('Document deleted.') }} aria-label={`Delete ${d.name}`}><Trash2 className="h-4 w-4" /></button>}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <Modal open={!!cur} onClose={() => setHist(null)} title="Version history">{cur && <ul className="space-y-2 text-[15px]"><li className="flex justify-between"><span className="font-semibold">Version {cur.version} (current)</span><span className="text-slate">{fmtDate(cur.uploadedAt)}</span></li>{cur.history.map((h) => <li key={h.version} className="flex justify-between"><span>Version {h.version}</span><span className="text-slate">{fmtDate(h.at)}</span></li>)}</ul>}</Modal>
    </div>
  )
}

export function ProjectDocuments({ p }) {
  const s = useBuild()
  const [up, setUp] = useState(false)
  const docs = s.documents.filter((d) => d.projectId === p.id)
  return (
    <div className="space-y-4">
      <div className="flex items-center"><p className="text-[15px]">{docs.length} documents, {docs.filter((d) => d.clientVisible).length} shared with the client.</p><button className="ml-auto btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setUp(true)}><Upload className="h-4 w-4" />Upload</button></div>
      <DocList docs={docs} editable />
      <UploadDoc open={up} p={p} onClose={() => setUp(false)} />
    </div>
  )
}

function UploadDoc({ open, p, onClose }) {
  const s = useBuild()
  const ref = useRef(null)
  const [v, setV] = useState({ file: null, name: '', category: 'Drawing', clientVisible: false, expiry: '' })
  const [pct, setPct] = useState(null)
  const [err, setErr] = useState('')
  if (!open) return null
  const pick = (f) => { if (!f) return; if (f.size > 25e6) return setErr(`${f.name} is larger than 25 MB.`); setErr(''); setV({ ...v, file: f, name: f.name }) }
  const submit = (e) => {
    e.preventDefault()
    if (!v.file) return setErr('Choose a file to upload.')
    let n = 0; setPct(0)
    const t = setInterval(() => { n += 20; setPct(n); if (n >= 100) { clearInterval(t); s.uploadDoc({ projectId: p.id, name: v.name.trim() || v.file.name, category: v.category, clientVisible: v.clientVisible, expiry: v.expiry || null, size: v.file.size > 1e6 ? `${(v.file.size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(v.file.size / 1e3))} KB` }); setPct(null); setV({ file: null, name: '', category: 'Drawing', clientVisible: false, expiry: '' }); onClose() } }, 120)
  }
  return (
    <Modal open onClose={onClose} title="Upload a document">
      <form onSubmit={submit} noValidate className="space-y-4">
        <button type="button" onClick={() => ref.current.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]) }} className="w-full rounded-xl border-2 border-dashed border-line p-6 text-center hover:border-ink/40">
          <Upload className="mx-auto h-6 w-6 text-slate" /><p className="mt-2 font-medium">{v.file ? v.file.name : 'Drop a file here or choose one'}</p><p className="text-sm text-slate">PDF, images or office files up to 25 MB. Same name uploads a new version.</p>
        </button>
        <input ref={ref} type="file" className="sr-only" onChange={(e) => pick(e.target.files[0])} aria-label="Choose file" />
        <Field label="Name" id="ud-n"><input id="ud-n" className="field" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category" id="ud-c"><select id="ud-c" className="field" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}>{['Drawing', 'Permit', 'Contract', 'Report', 'Other'].map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Expiry (permits)" id="ud-e"><input id="ud-e" type="date" className="field" value={v.expiry} onChange={(e) => setV({ ...v, expiry: e.target.value })} /></Field>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.clientVisible} onChange={(e) => setV({ ...v, clientVisible: e.target.checked })} />Share with the client</label>
        {pct != null && <div className="h-2 rounded-full bg-mist overflow-hidden" role="progressbar" aria-valuenow={pct} aria-label="Upload progress"><div className="h-full bg-bld transition-all" style={{ width: `${pct}%` }} /></div>}
        {err && <p className="text-sm text-bad" role="alert">{err}</p>}
        <div className="flex gap-2 justify-end"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark" disabled={pct != null}>Upload</button></div>
      </form>
    </Modal>
  )
}

// ---------------- weekly updates and messages (BLD-22, BLD-27, AI-B1)
export function ProjectUpdates({ p }) {
  const s = useBuild()
  const [draft, setDraft] = useState(null)
  const [msg, setMsg] = useState('')
  const ups = s.updates.filter((u) => u.projectId === p.id)
  const msgs = s.messages.filter((m) => m.projectId === p.id)
  const c = clientById(s, p.clientId)
  return (
    <div className="grid xl:grid-cols-2 gap-6 items-start">
      <div className="space-y-4">
        <div className="flex items-center"><h2 className="font-sans text-lg font-semibold">Weekly updates</h2><button className="ml-auto btn btn-sm btn-tour" onClick={() => setDraft(progressUpdate(s, p.id))}><Sparkles className="h-4 w-4" />Write this week's update</button></div>
        {draft && (
          <AiBox title="Draft weekly update" actions={<><button className="btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => { s.publishUpdate({ projectId: p.id, title: draft.title, body: draft.body, photos: draft.photos, ai: true }); setDraft(null) }}><Send className="h-4 w-4" />Publish to client</button><button className="btn btn-sm btn-ghost" onClick={() => setDraft(null)}>Discard</button></>}>
            <p className="text-xs text-slate mb-2">Written from {draft.sources}. Edit anything before publishing.</p>
            <label htmlFor="ud-title" className="sr-only">Title</label><input id="ud-title" className="field mb-2 font-semibold" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            <label htmlFor="ud-body" className="sr-only">Update text</label><textarea id="ud-body" rows={10} className="field text-[15px]" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
            {draft.photos.length > 0 && <div className="mt-2 flex gap-2">{draft.photos.map((src) => <img key={src} src={src} alt="" className="h-16 w-24 rounded-lg object-cover" />)}</div>}
          </AiBox>
        )}
        {ups.length ? ups.map((u) => <UpdatePost key={u.id} u={u} />) : <Empty title="No updates yet" text="Publish a weekly update so the client does not need to call." />}
      </div>
      <Section title={`Messages with ${c.name}`}>
        <ul className="space-y-3 max-h-[560px] overflow-y-auto">
          {msgs.map((m) => (
            <li key={m.id} className={clsx('flex gap-2', m.from === 'team' && 'flex-row-reverse')}>
              <div className={clsx('max-w-[85%] rounded-2xl px-3.5 py-2.5', m.from === 'team' ? 'bg-bld text-white' : m.from === 'ai' ? 'bg-brass/12 border border-brass/30' : 'bg-mist')}>
                <p className="text-xs font-semibold opacity-80">{m.who}{m.from === 'ai' && ' (AI, answered the client first)'}</p>
                <p className="text-[15px] leading-snug">{m.text}</p>
                <p className="text-[11px] opacity-70 mt-0.5">{fmtDateTime(m.at)}</p>
              </div>
            </li>
          ))}
          {!msgs.length && <li className="text-slate">No messages yet.</li>}
        </ul>
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!msg.trim()) return; s.sendMessage(p.id, msg.trim()); setMsg('') }}>
          <label htmlFor="pm-msg" className="sr-only">Reply to the client</label><input id="pm-msg" className="field" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Reply to the client" /><button className="btn bg-bld text-white hover:bg-bld-dark" aria-label="Send"><Send className="h-4 w-4" /></button>
        </form>
      </Section>
    </div>
  )
}
export function UpdatePost({ u }) {
  return (
    <article className="card p-5">
      <p className="text-xs text-slate">{fmtDate(u.publishedAt, { weekday: 'long', day: 'numeric', month: 'long' })}, {u.by}{u.ai && ' with the update assistant'}</p>
      <h3 className="mt-1 font-sans text-lg font-semibold">{u.title}</h3>
      <div className="mt-2 space-y-2 text-[15px] leading-relaxed">{u.body.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}</div>
      {u.photos?.length > 0 && <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">{u.photos.map((src) => <img key={src} src={src} alt="Progress photo" className="aspect-[4/3] w-full rounded-lg object-cover" />)}</div>}
    </article>
  )
}

// ---------------- team tasks, subcontractors and purchase orders (BLD-14, BLD-15)
export function ProjectTeam({ p }) {
  const s = useBuild()
  const [v, setV] = useState({ title: '', assignee: p.supervisorId, due: todayKey() })
  const [po, setPo] = useState(false)
  const tasks = s.teamTasks.filter((t) => t.projectId === p.id)
  const pk = s.packages.filter((x) => x.projectId === p.id)
  const people = [userById(s, p.pmId), userById(s, p.supervisorId), ...s.users.filter((u) => u.role === 'builder' && u.id !== p.pmId)].filter(Boolean)
  return (
    <div className="space-y-6">
      <Section title="Team tasks">
        <form className="flex flex-col sm:flex-row gap-2 mb-4" onSubmit={(e) => { e.preventDefault(); if (!v.title.trim()) return; s.addTeamTask({ projectId: p.id, ...v, title: v.title.trim() }); setV({ ...v, title: '' }); s.toast('Task added.') }}>
          <label htmlFor="tt-t" className="sr-only">New task</label><input id="tt-t" className="field" placeholder="New task, for example: confirm tile delivery" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
          <label htmlFor="tt-a" className="sr-only">Assign to</label><select id="tt-a" className="field sm:w-48" value={v.assignee} onChange={(e) => setV({ ...v, assignee: e.target.value })}>{people.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
          <label htmlFor="tt-d" className="sr-only">Due</label><input id="tt-d" type="date" className="field sm:w-44" value={v.due} onChange={(e) => setV({ ...v, due: e.target.value })} />
          <button className="btn bg-bld text-white hover:bg-bld-dark shrink-0"><Plus className="h-4 w-4" />Add</button>
        </form>
        <div className="grid md:grid-cols-3 gap-3">
          {['To do', 'Doing', 'Done'].map((col) => (
            <div key={col} className="rounded-xl bg-mist/60 p-3">
              <p className="text-sm font-semibold mb-2">{col} <span className="text-slate num">{tasks.filter((t) => t.status === col).length}</span></p>
              <ul className="space-y-2">{tasks.filter((t) => t.status === col).map((t) => (
                <li key={t.id} className="rounded-lg bg-white border border-line p-2.5">
                  <p className={clsx('text-[15px] leading-snug', col === 'Done' && 'line-through text-slate')}>{t.title}</p>
                  <div className="mt-1.5 flex items-center justify-between gap-2"><span className="flex items-center gap-1.5 text-xs text-slate"><Avatar agent={userById(s, t.assignee)} size={20} />{userById(s, t.assignee)?.name.split(' ')[0]}, <span className={clsx(t.status !== 'Done' && t.due < todayKey() && 'text-bad font-semibold')}>{fmtDate(t.due, { day: 'numeric', month: 'short' })}</span></span>
                    <select className="text-xs rounded border border-line h-7 px-1" value={t.status} onChange={(e) => s.setTeamTask(t.id, e.target.value)} aria-label={`Status of ${t.title}`}>{['To do', 'Doing', 'Done'].map((x) => <option key={x}>{x}</option>)}</select></div>
                </li>
              ))}</ul>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Subcontractor work packages">
        <div className="-mx-5 -mb-5"><RTable rows={pk} empty="No work packages on this project." columns={[
          { h: 'Subcontractor', cell: (x) => <span><span className="font-medium">{subById(s, x.subId)?.name}</span><span className="block text-xs text-slate">{subById(s, x.subId)?.trade}</span></span> },
          { h: 'Scope', cell: (x) => x.scope },
          { h: 'Value', right: true, num: true, cell: (x) => x.value.toLocaleString('en-PK') },
          { h: 'Paid', right: true, num: true, cell: (x) => `${x.paid.toLocaleString('en-PK')} (${Math.round((x.paid / x.value) * 100)}%)` },
          { h: 'Status', cell: (x) => <Badge tone={{ 'In progress': 'blue', 'Not started': 'grey', Delayed: 'red', Complete: 'green' }[x.status]}>{x.status}</Badge> },
        ]} /></div>
      </Section>
      <Section title="Purchase orders" action={<button className="btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setPo(true)}><Plus className="h-4 w-4" />New purchase order</button>}>
        <div className="-mx-5 -mb-5"><RTable rows={s.purchaseOrders.filter((x) => x.projectId === p.id)} empty="No purchase orders." columns={[
          { h: 'PO', cell: (x) => <span className="font-medium">{x.id}</span> },
          { h: 'Supplier', cell: (x) => <span>{x.supplier}<span className="block text-xs text-slate">{x.items}</span></span> },
          { h: 'Amount', right: true, num: true, cell: (x) => x.amount.toLocaleString('en-PK') },
          { h: 'Delivery due', cell: (x) => fmtDate(x.deliveryDue, { day: 'numeric', month: 'short' }) },
          { h: 'Status', cell: (x) => <Badge tone={{ Ordered: 'blue', Delivered: 'green', Late: 'red' }[x.status]}>{x.status}</Badge> },
          { h: '', cell: (x) => x.status !== 'Delivered' && <button className="btn btn-outline btn-sm" onClick={() => { s.receivePO(x.id); s.toast(`${x.id} received.`) }}>Mark received</button> },
        ]} /></div>
      </Section>
      <NewPO open={po} p={p} onClose={() => setPo(false)} />
    </div>
  )
}
function NewPO({ open, p, onClose }) {
  const s = useBuild()
  const [v, setV] = useState({ supplier: '', items: '', amount: '', category: 'Materials', deliveryDue: todayKey() })
  const [err, setErr] = useState('')
  if (!open) return null
  const submit = (e) => { e.preventDefault(); if (!v.supplier.trim() || !v.items.trim() || !(+v.amount > 0)) return setErr('Add the supplier, the items and the amount.'); s.addPO({ projectId: p.id, ...v, amount: +v.amount }); setV({ supplier: '', items: '', amount: '', category: 'Materials', deliveryDue: todayKey() }); onClose() }
  return (
    <Modal open onClose={onClose} title="New purchase order">
      <form onSubmit={submit} noValidate className="space-y-3">
        <Field label="Supplier" id="po-s"><input id="po-s" className="field" list="po-subs" value={v.supplier} onChange={(e) => setV({ ...v, supplier: e.target.value })} /><datalist id="po-subs">{s.subcontractors.map((x) => <option key={x.id} value={x.name} />)}</datalist></Field>
        <Field label="Items" id="po-i"><input id="po-i" className="field" value={v.items} onChange={(e) => setV({ ...v, items: e.target.value })} /></Field>
        <div className="grid grid-cols-3 gap-3"><Field label="Amount (PKR)" id="po-a"><input id="po-a" inputMode="numeric" className="field num" value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value.replace(/[^\d]/g, '') })} /></Field><Field label="Budget category" id="po-c"><select id="po-c" className="field" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}>{['Materials', 'Electrical', 'Plumbing', 'Finishes', 'Subcontractors', 'Equipment'].map((x) => <option key={x}>{x}</option>)}</select></Field><Field label="Delivery" id="po-d"><input id="po-d" type="date" className="field" value={v.deliveryDue} onChange={(e) => setV({ ...v, deliveryDue: e.target.value })} /></Field></div>
        {err && <p className="text-sm text-bad" role="alert">{err}</p>}
        <button className="btn w-full bg-bld text-white hover:bg-bld-dark">Issue purchase order</button>
      </form>
    </Modal>
  )
}
