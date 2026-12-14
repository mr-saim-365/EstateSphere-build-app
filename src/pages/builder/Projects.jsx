import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, LayoutGrid, List } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Title, Health, Progress, RTable, Empty } from '../../components/kit'
import { Modal, Field } from '../../components/ui'
import { health, contractValue, clientById, userById, todayKey, addDays } from '../../lib/calc'
import { PHASE_TEMPLATES } from '../../data/seed'
import { pkr, fmtDate } from '../../lib/format'

export default function Projects() {
  const s = useBuild()
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const [f, setF] = useState('All')
  const [view, setView] = useState('grid')
  const rows = useMemo(() => s.projects.map((p) => ({ p, h: health(s, p) })), [s])
  const list = rows.filter((r) => f === 'All' || r.h.label === f)
  return (
    <div className="animate-rise">
      <Title title="Projects" text={`${s.projects.length} projects. Health is worked out from the schedule forecast and budget.`}>
        <button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => setSp({ new: '1' })}><Plus className="h-4 w-4" />New project</button>
      </Title>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {['All', 'On track', 'At risk', 'Delayed', 'Planning'].map((x) => <button key={x} onClick={() => setF(x)} className={clsx('chip', f === x && 'bg-ink text-white')} aria-pressed={f === x}>{x} <span className="num opacity-70">{x === 'All' ? rows.length : rows.filter((r) => r.h.label === x).length}</span></button>)}
        <div className="ml-auto flex rounded-lg border border-line bg-white p-0.5" role="group" aria-label="View">
          <button onClick={() => setView('grid')} className={clsx('grid h-8 w-9 place-items-center rounded-md', view === 'grid' && 'bg-mist')} aria-pressed={view === 'grid'} aria-label="Cards"><LayoutGrid className="h-4 w-4" /></button>
          <button onClick={() => setView('list')} className={clsx('grid h-8 w-9 place-items-center rounded-md', view === 'list' && 'bg-mist')} aria-pressed={view === 'list'} aria-label="Table"><List className="h-4 w-4" /></button>
        </div>
      </div>
      {!list.length ? <Empty title="No projects match" text="Try another filter." /> : view === 'grid' ? (
        <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map(({ p, h }) => (
            <li key={p.id}>
              <button onClick={() => nav(`/projects/${p.id}`)} className="card w-full overflow-hidden text-left hover:shadow-lift transition-shadow">
                <div className="relative aspect-[16/9]"><img src={p.cover} alt="" className="h-full w-full object-cover" /><span className="absolute left-3 top-3"><Health h={h.label} /></span></div>
                <div className="p-4">
                  <p className="text-xs text-slate">{p.code}, {p.type}</p>
                  <p className="font-semibold text-lg leading-snug">{p.name}</p>
                  <p className="text-sm text-slate">{clientById(s, p.clientId).name}, {p.city}</p>
                  {p.status === 'Active' ? <>
                    <div className="mt-3 flex items-center gap-2"><Progress value={h.sc.progress} tone={h.label === 'Delayed' ? 'bad' : h.label === 'At risk' ? 'warn' : 'bld'} /><span className="num text-sm font-semibold">{h.sc.progress}%</span></div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <div><dt className="text-xs text-slate">Contract</dt><dd className="num font-medium">{pkr(contractValue(s, p))}</dd></div>
                      <div><dt className="text-xs text-slate">Handover</dt><dd className={clsx('font-medium', h.sc.slip && 'text-bad')}>{fmtDate(h.sc.forecastEnd, { day: 'numeric', month: 'short' })}{h.sc.slip ? ` (+${h.sc.slip}d)` : ''}</dd></div>
                    </dl>
                  </> : <p className="mt-3 text-sm text-slate">{p.stageLabel}. Planned start {fmtDate(p.start, { day: 'numeric', month: 'short' })}.</p>}
                </div>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <RTable rows={list} rowKey={(r) => r.p.id} onRow={(r) => nav(`/projects/${r.p.id}`)} columns={[
          { h: 'Project', cell: (r) => <span><span className="font-semibold">{r.p.name}</span><span className="block text-xs text-slate">{r.p.code}, {clientById(s, r.p.clientId).name}</span></span> },
          { h: 'Health', cell: (r) => <Health h={r.h.label} /> },
          { h: 'Progress', num: true, cell: (r) => (r.h.sc ? `${r.h.sc.progress}%` : '—') },
          { h: 'Schedule', cell: (r) => (r.h.sc ? (r.h.sc.slip ? <span className="text-bad font-medium">+{r.h.sc.slip} days</span> : 'On time') : '—') },
          { h: 'Budget', cell: (r) => (r.h.b ? (r.h.b.pct > 0 ? <span className="text-brass-dark font-medium">+{r.h.b.pct.toFixed(1)}%</span> : 'Within') : '—') },
          { h: 'Contract', right: true, num: true, cell: (r) => pkr(contractValue(s, r.p)) },
          { h: 'Manager', cell: (r) => userById(s, r.p.pmId)?.name },
        ]} />
      )}
      <NewProject open={sp.get('new') === '1'} onClose={() => setSp({})} />
    </div>
  )
}

function NewProject({ open, onClose }) {
  const s = useBuild()
  const nav = useNavigate()
  const blank = () => ({ name: '', template: 'New home', type: '', clientId: '', clientName: '', clientEmail: '', clientPhone: '', address: '', city: 'Lahore', contract: '', start: addDays(todayKey(), 7), end: addDays(todayKey(), 187), pmId: s.session.id, supervisorId: 'u-asif', marginPct: 15 })
  const [v, setV] = useState(blank)
  const [err, setErr] = useState({})
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!v.name.trim()) er.name = 'Give the project a name.'
    if (!v.clientId && !v.clientName.trim()) er.client = 'Choose a client or add a new one.'
    if (!v.address.trim()) er.address = 'Add the site address.'
    if (!(+v.contract > 0)) er.contract = 'Enter the contract value in PKR.'
    if (v.end <= v.start) er.end = 'The end date must be after the start date.'
    setErr(er)
    if (Object.keys(er).length) return
    const id = s.createProject({ ...v, contract: +v.contract })
    s.toast('Project created with phases from the template.')
    setV(blank()); onClose(); nav(`/projects/${id}`)
  }
  return (
    <Modal open={open} onClose={onClose} title="New project" wide>
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Project name" id="np-name" error={err.name}><input id="np-name" className="field" value={v.name} onChange={set('name')} placeholder="For example: Ahmed Residence" /></Field>
          <Field label="Phase template" id="np-tpl"><select id="np-tpl" className="field" value={v.template} onChange={set('template')}>{Object.keys(PHASE_TEMPLATES).map((t) => <option key={t}>{t}</option>)}</select></Field>
        </div>
        <div className="rounded-xl bg-mist/60 p-3"><p className="text-sm font-medium mb-2">Phases from the template</p><div className="flex flex-wrap gap-1.5">{PHASE_TEMPLATES[v.template].map((p, i) => <span key={p} className="chip h-7 bg-white text-xs">{i + 1}. {p}</span>)}</div></div>
        <fieldset className="grid sm:grid-cols-2 gap-4">
          <legend className="label">Client</legend>
          <Field label="Existing client" id="np-client" error={err.client}><select id="np-client" className="field" value={v.clientId} onChange={set('clientId')}><option value="">New client…</option>{s.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          {!v.clientId && <Field label="New client name" id="np-cn"><input id="np-cn" className="field" value={v.clientName} onChange={set('clientName')} /></Field>}
          {!v.clientId && <Field label="Client email" id="np-ce"><input id="np-ce" type="email" className="field" value={v.clientEmail} onChange={set('clientEmail')} /></Field>}
          {!v.clientId && <Field label="Client phone" id="np-cp"><input id="np-cp" className="field" value={v.clientPhone} onChange={set('clientPhone')} /></Field>}
        </fieldset>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2"><Field label="Site address" id="np-addr" error={err.address}><input id="np-addr" className="field" value={v.address} onChange={set('address')} /></Field></div>
          <Field label="City" id="np-city"><select id="np-city" className="field" value={v.city} onChange={set('city')}>{['Lahore', 'Islamabad', 'Rawalpindi', 'Karachi', 'Faisalabad', 'Multan'].map((c) => <option key={c}>{c}</option>)}</select></Field>
        </div>
        <div className="grid sm:grid-cols-4 gap-4">
          <Field label="Contract value (PKR)" id="np-cv" error={err.contract}><input id="np-cv" inputMode="numeric" className="field num" value={v.contract} onChange={(e) => setV({ ...v, contract: e.target.value.replace(/[^\d]/g, '') })} placeholder="25000000" /></Field>
          <Field label="Target margin %" id="np-m" hint="Sets the starting budget"><input id="np-m" inputMode="numeric" className="field num" value={v.marginPct} onChange={set('marginPct')} /></Field>
          <Field label="Start" id="np-s"><input id="np-s" type="date" className="field" value={v.start} onChange={set('start')} /></Field>
          <Field label="Planned handover" id="np-e" error={err.end}><input id="np-e" type="date" className="field" value={v.end} onChange={set('end')} /></Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Project manager" id="np-pm"><select id="np-pm" className="field" value={v.pmId} onChange={set('pmId')}>{s.users.filter((u) => u.role === 'builder').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
          <Field label="Site supervisor" id="np-sup"><select id="np-sup" className="field" value={v.supervisorId} onChange={set('supervisorId')}>{s.users.filter((u) => u.role === 'site').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
        </div>
        {+v.contract > 0 && <p className="text-sm text-slate">Starting budget {pkr(Math.round(+v.contract * (1 - v.marginPct / 100)), { compact: false })}, split across cost categories. You can change every line afterwards.</p>}
        <div className="flex gap-2 justify-end"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark">Create project</button></div>
      </form>
    </Modal>
  )
}
