import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Camera, ListChecks, Wrench, FilePlus2, CheckCircle2, Circle, ChevronRight, CloudSun } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { useCurrentProject } from '../../components/Shell'
import { Badge, LogStatus, Progress, CoStatus, Empty, compressImage } from '../../components/kit'
import { Modal, Field } from '../../components/ui'
import { schedule, todayKey, userById } from '../../lib/calc'
import { fmtDate, ago } from '../../lib/format'
import { LogForm, LogView, PunchList, PunchForm } from '../builder/SiteWork'
import { ChangeOrderForm } from '../builder/Decisions'

const H = ({ children, sub }) => <div className="mb-4"><h1 className="text-2xl font-semibold">{children}</h1>{sub && <p className="text-slate text-[15px]">{sub}</p>}</div>

export function SiteHome() {
  const s = useBuild()
  const p = useCurrentProject()
  if (!p) return <Empty title="No projects assigned" />
  const me = userById(s, s.session.id)
  const sc = schedule(s, p.id)
  const t0 = todayKey()
  const todayLog = s.dailyLogs.find((l) => l.projectId === p.id && l.date === t0)
  const tasks = s.teamTasks.filter((t) => t.projectId === p.id && t.assignee === me.id && t.status !== 'Done')
  const active = sc.tasks.filter((t) => t.progress > 0 && t.progress < 100)
  const snags = s.punch.filter((x) => x.projectId === p.id && x.status !== 'Closed')
  const A = [['/site/log', 'Daily log', ClipboardList, todayLog ? 'Submitted today' : 'Not done yet'], ['/site/photos', 'Photos', Camera, 'Take and upload'], ['/site/tasks', 'Tasks', ListChecks, `${tasks.length} open`], ['/site/punch', 'Punch list', Wrench, `${snags.length} open`], ['/site/change', 'Change request', FilePlus2, 'Raise a change']]
  return (
    <div className="animate-rise space-y-5">
      <div><p className="text-slate">{fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1 className="text-2xl font-semibold">Salam, {me.name.split(' ')[0]}</h1></div>
      <div className="card p-4">
        <div className="flex items-center justify-between"><p className="font-semibold">{p.name}</p><span className="num font-semibold">{sc.progress}%</span></div>
        <Progress value={sc.progress} className="mt-2" label="Project progress" />
        <p className="mt-2 text-sm text-slate">{p.address}</p>
        {active.length > 0 && <ul className="mt-3 space-y-1.5 text-[15px]">{active.map((t) => <li key={t.id} className="flex justify-between gap-2"><span>{t.name}</span><span className={clsx('num font-medium', t.delay && 'text-bad')}>{t.progress}%{t.delay ? `, ${t.delay}d late` : ''}</span></li>)}</ul>}
      </div>
      {!todayLog && <Link to="/site/log" className="flex items-center gap-3 rounded-2xl bg-bld p-4 text-white"><CloudSun className="h-8 w-8" /><span className="flex-1"><span className="block font-semibold text-lg">Submit today's log</span><span className="text-white/80 text-sm">Weather, crew, work done and photos. About 2 minutes.</span></span><ChevronRight /></Link>}
      <ul className="grid grid-cols-2 gap-3">
        {A.map(([to, l, I, sub]) => <li key={to}><Link to={to} className="card flex flex-col gap-2 p-4 min-h-[110px] hover:shadow-lift"><I className="h-7 w-7 text-bld" /><span className="font-semibold">{l}</span><span className="text-sm text-slate">{sub}</span></Link></li>)}
      </ul>
      {tasks.length > 0 && <section><h2 className="font-sans text-lg font-semibold mb-2">My tasks</h2><TaskList tasks={tasks} /></section>}
    </div>
  )
}

function TaskList({ tasks }) {
  const s = useBuild()
  return (
    <ul className="space-y-2">
      {tasks.map((t) => (
        <li key={t.id}><button onClick={() => { s.setTeamTask(t.id, t.status === 'Done' ? 'To do' : 'Done'); s.toast(t.status === 'Done' ? 'Task reopened.' : 'Task done. Nice.') }} className="card w-full flex items-center gap-3 p-4 text-left min-h-[64px]" aria-pressed={t.status === 'Done'}>
          {t.status === 'Done' ? <CheckCircle2 className="h-7 w-7 text-ok shrink-0" /> : <Circle className="h-7 w-7 text-slate/50 shrink-0" />}
          <span className="flex-1"><span className={clsx('block text-[15px] font-medium', t.status === 'Done' && 'line-through text-slate')}>{t.title}</span><span className={clsx('text-sm', t.status !== 'Done' && t.due < todayKey() ? 'text-bad font-medium' : 'text-slate')}>Due {fmtDate(t.due, { weekday: 'short', day: 'numeric', month: 'short' })}</span></span>
          {t.status === 'Doing' && <Badge tone="blue">Doing</Badge>}
        </button></li>
      ))}
    </ul>
  )
}

export function SiteLog() {
  const s = useBuild()
  const p = useCurrentProject()
  const [open, setOpen] = useState(null)
  const mine = s.dailyLogs.filter((l) => l.projectId === p.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  const cur = mine.find((l) => l.id === open)
  return (
    <div className="animate-rise space-y-6">
      <H sub={`${p.name}, ${fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'short' })}`}>Daily log</H>
      <LogForm projectId={p.id} />
      <section><h2 className="font-sans text-lg font-semibold mb-2">Recent logs</h2>
        <ul className="space-y-2">{mine.map((l) => <li key={l.id}><button onClick={() => setOpen(l.id)} className="card w-full p-3 text-left flex items-center gap-3"><span className="flex-1 min-w-0"><span className="block font-medium">{fmtDate(l.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span><span className="block text-sm text-slate truncate">{l.workDone}</span></span><LogStatus s={l.status} /></button></li>)}</ul>
      </section>
      <Modal open={!!cur} onClose={() => setOpen(null)} title="Daily log">{cur && <LogView l={cur} />}</Modal>
    </div>
  )
}

export function SitePhotos() {
  const s = useBuild()
  const p = useCurrentProject()
  const ref = useRef(null)
  const [pending, setPending] = useState([])
  const [meta, setMeta] = useState({ caption: '', area: '', client: true })
  const [busy, setBusy] = useState(false)
  const photos = s.photos.filter((x) => x.projectId === p.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12)
  const pick = async (files) => {
    setBusy(true)
    try { const out = []; for (const f of [...files].filter((x) => x.type.startsWith('image/')).slice(0, 8)) out.push(await compressImage(f, 1600, 0.75)); setPending([...pending, ...out]) } catch (e) { s.toast(e.message, 'warn') }
    setBusy(false)
  }
  const sc = schedule(s, p.id)
  const phase = sc.tasks.find((t) => t.progress > 0 && t.progress < 100)?.phase || 'Site'
  return (
    <div className="animate-rise space-y-5">
      <H sub={p.name}>Photos</H>
      <button onClick={() => ref.current.click()} disabled={busy} className="w-full rounded-2xl border-2 border-dashed border-bld/40 bg-bld-light/40 p-6 flex flex-col items-center gap-2 text-bld"><Camera className="h-10 w-10" /><span className="font-semibold text-lg">{busy ? 'Preparing photos…' : 'Take or choose photos'}</span><span className="text-sm text-slate">Up to 8 at a time</span></button>
      <input ref={ref} type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={(e) => { pick(e.target.files); e.target.value = '' }} aria-label="Take or choose photos" />
      {pending.length > 0 && (
        <div className="card p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">{pending.map((src, i) => <img key={i} src={src} alt={`New photo ${i + 1}`} className="aspect-square w-full rounded-lg object-cover" />)}</div>
          <Field label="Caption" id="sp-c"><input id="sp-c" className="field" value={meta.caption} onChange={(e) => setMeta({ ...meta, caption: e.target.value })} placeholder="What does it show?" /></Field>
          <Field label="Area" id="sp-a"><input id="sp-a" className="field" value={meta.area} onChange={(e) => setMeta({ ...meta, area: e.target.value })} placeholder="For example: master bedroom" /></Field>
          <label className="flex items-center gap-2 text-[15px]"><input type="checkbox" checked={meta.client} onChange={(e) => setMeta({ ...meta, client: e.target.checked })} />Client can see these</label>
          <div className="flex gap-2"><button className="btn btn-outline flex-1" onClick={() => setPending([])}>Clear</button><button className="btn bg-bld text-white hover:bg-bld-dark flex-1" onClick={() => { s.addPhotos(p.id, pending, { caption: meta.caption.trim() || 'Site photo', area: meta.area.trim() || 'Site', phase, clientVisible: meta.client }); setPending([]); setMeta({ caption: '', area: '', client: true }) }}>Upload {pending.length}</button></div>
        </div>
      )}
      <section><h2 className="font-sans text-lg font-semibold mb-2">Recent</h2><ul className="grid grid-cols-3 gap-2">{photos.map((ph) => <li key={ph.id}><img src={ph.src} alt={ph.caption} className="aspect-square w-full rounded-lg object-cover" /><p className="text-xs text-slate mt-0.5 truncate">{ph.caption}</p></li>)}</ul></section>
    </div>
  )
}

export function SiteTasks() {
  const s = useBuild()
  const p = useCurrentProject()
  const me = s.session.id
  const all = s.teamTasks.filter((t) => t.projectId === p.id && t.assignee === me)
  return (
    <div className="animate-rise space-y-5">
      <H sub={p.name}>My tasks</H>
      {all.length ? <><TaskList tasks={all.filter((t) => t.status !== 'Done')} />{all.some((t) => t.status === 'Done') && <><h2 className="font-sans font-semibold text-slate">Done</h2><TaskList tasks={all.filter((t) => t.status === 'Done')} /></>}</> : <Empty title="No tasks" text="Tasks from your project manager appear here." />}
    </div>
  )
}

export function SitePunch() {
  const s = useBuild()
  const p = useCurrentProject()
  const [add, setAdd] = useState(false)
  const items = s.punch.filter((x) => x.projectId === p.id)
  return (
    <div className="animate-rise space-y-4">
      <H sub={`${p.name}. ${items.filter((x) => x.status !== 'Closed').length} open.`}>Punch list</H>
      <button className="btn w-full bg-bld text-white hover:bg-bld-dark h-12" onClick={() => setAdd(true)}><Wrench className="h-5 w-5" />Add a snag</button>
      <PunchList compact items={[...items.filter((x) => x.status !== 'Closed'), ...items.filter((x) => x.status === 'Closed')]} onStatus={(id, st) => { s.setPunch(id, st); s.toast(`Marked ${st.toLowerCase()}.`) }} />
      <Modal open={add} onClose={() => setAdd(false)} title="Add a snag"><PunchForm projectId={p.id} onDone={() => setAdd(false)} /></Modal>
    </div>
  )
}

export function SiteChange() {
  const s = useBuild()
  const p = useCurrentProject()
  const [open, setOpen] = useState(false)
  const me = userById(s, s.session.id)
  const mine = s.changeOrders.filter((c) => c.projectId === p.id && c.raisedBy === me.name).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <div className="animate-rise space-y-5">
      <H sub={`${p.name}. Your project manager checks the numbers and sends it to the client.`}>Change request</H>
      <button className="btn w-full bg-bld text-white hover:bg-bld-dark h-12" onClick={() => setOpen(true)}><FilePlus2 className="h-5 w-5" />Raise a change request</button>
      <section><h2 className="font-sans text-lg font-semibold mb-2">My requests</h2>
        {mine.length ? <ul className="space-y-2">{mine.map((c) => <li key={c.id} className="card p-3"><div className="flex items-center justify-between gap-2"><p className="font-medium">{c.title}</p><CoStatus s={c.status} /></div><p className="text-sm text-slate">{c.id}, raised {ago(c.createdAt)}</p></li>)}</ul> : <p className="text-slate">No requests yet.</p>}
      </section>
      <ChangeOrderForm open={open} projectId={p.id} site onClose={() => setOpen(false)} />
    </div>
  )
}
