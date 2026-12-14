import { useEffect, useRef, useState } from 'react'
import { Plus, Sparkles, Mic, MicOff, Eye, EyeOff, Upload, Trash2, Share2, CheckCircle2 } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Section, Badge, RTable, LogStatus, PunchStatus, Empty, PhotoPicker, compressImage } from '../../components/kit'
import { Modal, Field, AiLabel } from '../../components/ui'
import { BeforeAfter, Lightbox } from '../../components/media'
import { projectById, todayKey } from '../../lib/calc'
import { summariseSiteNotes } from '../../lib/ai'
import { fmtDate, fmtDateTime } from '../../lib/format'

// ---------------- daily logs (BLD-09)
export function LogView({ l, actions }) {
  const s = useBuild()
  const [lb, setLb] = useState(null)
  return (
    <div className="space-y-3 text-[15px]">
      <div className="flex flex-wrap gap-2 items-center"><LogStatus s={l.status} />{l.shared && <Badge tone="blue">Shared with client</Badge>}<span className="text-sm text-slate">{projectById(s, l.projectId)?.name}, by {l.author}</span></div>
      <dl className="grid grid-cols-3 gap-3 text-sm"><div><dt className="text-slate">Weather</dt><dd className="font-medium">{l.weather || '—'}{l.temp ? `, ${l.temp}°C` : ''}</dd></div><div><dt className="text-slate">Crew on site</dt><dd className="font-medium num">{l.crew ?? '—'}</dd></div><div><dt className="text-slate">Date</dt><dd className="font-medium">{fmtDate(l.date, { weekday: 'short', day: 'numeric', month: 'short' })}</dd></div></dl>
      {[['Work completed', l.workDone], ['Materials delivered', l.materials], ['Issues', l.issues], ['Safety', l.safety]].map(([k, v]) => v ? <div key={k}><p className="text-sm font-semibold">{k}</p><p className={clsx('leading-relaxed', k === 'Issues' && 'text-bad')}>{v}</p></div> : null)}
      {l.photos?.length > 0 && <div className="flex flex-wrap gap-2">{l.photos.map((p, i) => <button key={i} onClick={() => setLb(i)} className="h-20 w-28 overflow-hidden rounded-lg"><img src={p} alt={`Log photo ${i + 1}`} className="h-full w-full object-cover" /></button>)}</div>}
      {actions}
      <Lightbox items={(l.photos || []).map((src, i) => ({ src, caption: `Daily log photo ${i + 1}`, sub: fmtDate(l.date) }))} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </div>
  )
}

export function LogActions({ l, onDone }) {
  const s = useBuild()
  if (l.status === 'Submitted') return <div className="flex flex-wrap gap-2 pt-1"><button className="btn bg-bld text-white hover:bg-bld-dark btn-sm" onClick={() => { s.approveLog(l.id, true); onDone?.() }}><Share2 className="h-4 w-4" />Approve and share with client</button><button className="btn btn-outline btn-sm" onClick={() => { s.approveLog(l.id, false); onDone?.() }}><CheckCircle2 className="h-4 w-4" />Approve, keep internal</button></div>
  return <label className="flex items-center gap-2 text-sm pt-1"><input type="checkbox" checked={l.shared} onChange={(e) => { s.shareLog(l.id, e.target.checked); s.toast(e.target.checked ? 'Shared with the client.' : 'Hidden from the client.') }} />Shared with the client</label>
}

export function ProjectLogs({ p }) {
  const s = useBuild()
  const [open, setOpen] = useState(null)
  const [add, setAdd] = useState(false)
  const list = s.dailyLogs.filter((l) => l.projectId === p.id).sort((a, b) => b.date.localeCompare(a.date))
  const cur = list.find((l) => l.id === open)
  return (
    <div className="space-y-4">
      <div className="flex items-center"><p className="text-[15px]">{list.length} logs. {list.filter((l) => l.status === 'Submitted').length} waiting for approval.</p><button className="ml-auto btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />New daily log</button></div>
      <RTable rows={list} onRow={(l) => setOpen(l.id)} empty="No daily logs yet. Site supervisors submit them from their phones." columns={[
        { h: 'Date', cell: (l) => fmtDate(l.date, { weekday: 'short', day: 'numeric', month: 'short' }) },
        { h: 'Work', cell: (l) => <span className="line-clamp-2">{l.workDone}</span> },
        { h: 'Crew', num: true, cell: (l) => l.crew },
        { h: 'Issues', cell: (l) => (l.issues ? <Badge tone="amber">Yes</Badge> : '—') },
        { h: 'Status', cell: (l) => <LogStatus s={l.status} /> },
        { h: 'Client', cell: (l) => (l.shared ? 'Shared' : 'Internal') },
      ]} />
      <Modal open={!!cur} onClose={() => setOpen(null)} title="Daily log">{cur && <LogView l={cur} actions={<LogActions l={cur} onDone={() => setOpen(null)} />} />}</Modal>
      <Modal open={add} onClose={() => setAdd(false)} title="New daily log" wide><LogForm projectId={p.id} onDone={() => setAdd(false)} /></Modal>
    </div>
  )
}

/** Daily log form with the site report summariser (AI-B3) and optional voice notes. */
export function LogForm({ projectId, onDone }) {
  const s = useBuild()
  const blank = { raw: '', weather: 'Sunny', temp: '', crew: '', workDone: '', materials: '', issues: '', safety: '', photos: [] }
  const [v, setV] = useState(blank)
  const [ai, setAi] = useState(null)
  const [err, setErr] = useState('')
  const [rec, setRec] = useState(false)
  const recRef = useRef(null)
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  useEffect(() => () => recRef.current?.stop(), [])
  const voice = () => {
    if (!SR) return s.toast('Voice notes need Chrome or Edge on this device. You can type the notes instead.', 'warn')
    if (rec) { recRef.current?.stop(); setRec(false); return }
    const r = new SR(); r.lang = 'en-PK'; r.continuous = true; r.interimResults = false
    r.onresult = (e) => { const t = [...e.results].slice(e.resultIndex).map((x) => x[0].transcript).join(' '); setV((x) => ({ ...x, raw: `${x.raw} ${t}`.trim() })) }
    r.onend = () => setRec(false); r.onerror = () => setRec(false)
    recRef.current = r; r.start(); setRec(true)
  }
  const tidy = () => {
    const r = summariseSiteNotes(v.raw)
    setAi(r)
    setV({ ...v, weather: r.weather || v.weather, temp: r.temp ? String(r.temp) : v.temp, crew: r.crew ? String(r.crew) : v.crew, workDone: r.workDone || v.workDone, materials: r.materials, issues: r.issues, safety: r.safety })
  }
  const submit = (e) => {
    e.preventDefault()
    if (!v.workDone.trim()) return setErr('Describe the work completed today, or write notes and tap Tidy up.')
    if (!(+v.crew > 0)) return setErr('Enter how many people were on site.')
    s.submitLog({ projectId, raw: v.raw, weather: v.weather, temp: +v.temp || null, crew: +v.crew, workDone: v.workDone.trim(), materials: v.materials.trim(), issues: v.issues.trim(), safety: v.safety.trim() || 'No safety notes recorded.', photos: v.photos })
    s.toast('Daily log submitted for approval.')
    setV(blank); setAi(null); onDone?.()
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="rounded-xl border border-brass/30 bg-brass/8 p-3">
        <label htmlFor="lg-raw" className="label flex items-center gap-2">Quick notes <AiLabel /></label>
        <textarea id="lg-raw" rows={3} className="field" value={v.raw} onChange={(e) => setV({ ...v, raw: e.target.value })} placeholder="Type or speak the day's notes, for example: sunny 19 deg, 14 workers, conduits done in master bedroom, 40 rolls cable delivered, 2 DB boxes wrong size" />
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={clsx('btn btn-sm', rec ? 'bg-bad text-white' : 'btn-outline')} onClick={voice} aria-pressed={rec}>{rec ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}{rec ? 'Stop recording' : 'Voice note'}</button>
          <button type="button" className="btn btn-sm btn-tour" onClick={tidy} disabled={!v.raw.trim()}><Sparkles className="h-4 w-4" />Tidy up into a report</button>
        </div>
        {ai && <p className="mt-2 text-sm">Report drafted below. {ai.flags.map((f) => <Badge key={f.text} tone={f.tone} className="ml-1">{f.text}</Badge>)} Check it before submitting.</p>}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Weather" id="lg-w"><select id="lg-w" className="field" value={v.weather} onChange={(e) => setV({ ...v, weather: e.target.value })}>{['Sunny', 'Clear', 'Partly cloudy', 'Cloudy', 'Rain', 'Foggy', 'Humid', 'Hot', 'Windy', 'Cold', v.weather].filter((x, i, a) => x && a.indexOf(x) === i).map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Temp °C" id="lg-t"><input id="lg-t" inputMode="numeric" className="field num" value={v.temp} onChange={(e) => setV({ ...v, temp: e.target.value.replace(/[^\d]/g, '') })} /></Field>
        <Field label="Crew count" id="lg-c"><input id="lg-c" inputMode="numeric" className="field num" value={v.crew} onChange={(e) => setV({ ...v, crew: e.target.value.replace(/[^\d]/g, '') })} /></Field>
      </div>
      <Field label="Work completed" id="lg-wd"><textarea id="lg-wd" rows={3} className="field" value={v.workDone} onChange={(e) => setV({ ...v, workDone: e.target.value })} /></Field>
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Materials delivered" id="lg-m"><textarea id="lg-m" rows={2} className="field" value={v.materials} onChange={(e) => setV({ ...v, materials: e.target.value })} /></Field>
        <Field label="Issues or delays" id="lg-i"><textarea id="lg-i" rows={2} className="field" value={v.issues} onChange={(e) => setV({ ...v, issues: e.target.value })} /></Field>
      </div>
      <Field label="Safety notes" id="lg-s"><input id="lg-s" className="field" value={v.safety} onChange={(e) => setV({ ...v, safety: e.target.value })} placeholder="Helmets and boots worn. No incidents." /></Field>
      <div><p className="label">Photos</p><PhotoPicker photos={v.photos} onChange={(photos) => setV({ ...v, photos })} max={6} label="Take or add" /></div>
      {err && <p className="text-sm text-bad" role="alert">{err}</p>}
      <button className="btn w-full bg-bld text-white hover:bg-bld-dark">Submit daily log</button>
    </form>
  )
}

// ---------------- photo log (BLD-10)
export function PhotoGrid({ photos, editable }) {
  const s = useBuild()
  const [lb, setLb] = useState(null)
  const [edit, setEdit] = useState(null)
  if (!photos.length) return <Empty title="No photos yet" text="Photos from daily logs and uploads appear here." />
  const cur = photos.find((p) => p.id === edit)
  return (
    <>
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {photos.map((ph, i) => (
          <li key={ph.id} className="card overflow-hidden">
            <button onClick={() => setLb(i)} className="block w-full aspect-[4/3]" aria-label={`Open ${ph.caption}`}><img src={ph.src} alt={ph.caption} className="h-full w-full object-cover" loading="lazy" /></button>
            <div className="p-2.5">
              <p className="text-sm font-medium leading-snug line-clamp-2">{ph.caption}</p>
              <p className="text-xs text-slate">{ph.area}, {fmtDate(ph.date, { day: 'numeric', month: 'short' })}</p>
              {editable && <div className="mt-1.5 flex items-center gap-1">
                <button className={clsx('grid h-8 w-8 place-items-center rounded-md', ph.clientVisible ? 'text-ok hover:bg-ok/10' : 'text-slate hover:bg-mist')} onClick={() => { s.updatePhoto(ph.id, { clientVisible: !ph.clientVisible }); s.toast(ph.clientVisible ? 'Hidden from the client.' : 'Visible in the client gallery.') }} aria-label={ph.clientVisible ? 'Visible to client. Hide' : 'Hidden from client. Show'} title={ph.clientVisible ? 'Client can see this' : 'Internal only'}>{ph.clientVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>
                <button className="btn btn-ghost btn-sm h-8 text-xs" onClick={() => setEdit(ph.id)}>Edit</button>
              </div>}
            </div>
          </li>
        ))}
      </ul>
      <Lightbox items={photos.map((p) => ({ src: p.src, caption: p.caption, sub: `${p.area}, ${p.phase}, ${fmtDate(p.date)}` }))} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
      <Modal open={!!cur} onClose={() => setEdit(null)} title="Edit photo">{cur && <PhotoEdit ph={cur} onClose={() => setEdit(null)} />}</Modal>
    </>
  )
}
function PhotoEdit({ ph, onClose }) {
  const s = useBuild()
  const [v, setV] = useState({ caption: ph.caption, area: ph.area, phase: ph.phase, tags: ph.tags.join(', ') })
  return (
    <div className="space-y-4">
      <img src={ph.src} alt="" className="w-full rounded-lg aspect-[3/2] object-cover" />
      <Field label="Caption" id="pe-c"><input id="pe-c" className="field" value={v.caption} onChange={(e) => setV({ ...v, caption: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Area" id="pe-a"><input id="pe-a" className="field" value={v.area} onChange={(e) => setV({ ...v, area: e.target.value })} /></Field><Field label="Phase" id="pe-p"><input id="pe-p" className="field" value={v.phase} onChange={(e) => setV({ ...v, phase: e.target.value })} /></Field></div>
      <Field label="Tags" id="pe-t" hint="Separate with commas"><input id="pe-t" className="field" value={v.tags} onChange={(e) => setV({ ...v, tags: e.target.value })} /></Field>
      <div className="flex justify-between gap-2"><button className="btn btn-ghost text-bad" onClick={() => { s.deletePhoto(ph.id); s.toast('Photo deleted.'); onClose() }}><Trash2 className="h-4 w-4" />Delete</button><div className="flex gap-2"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark" onClick={() => { s.updatePhoto(ph.id, { ...v, tags: v.tags.split(',').map((x) => x.trim()).filter(Boolean) }); s.toast('Photo updated.'); onClose() }}>Save</button></div></div>
    </div>
  )
}

export function ProjectPhotos({ p }) {
  const s = useBuild()
  const all = s.photos.filter((x) => x.projectId === p.id).sort((a, b) => b.date.localeCompare(a.date))
  const [phase, setPhase] = useState('All')
  const [area, setArea] = useState('All')
  const [busy, setBusy] = useState(false)
  const ref = useRef(null)
  const list = all.filter((x) => (phase === 'All' || x.phase === phase) && (area === 'All' || x.area === area))
  const upload = async (files) => {
    setBusy(true)
    try { const out = []; for (const f of [...files].filter((x) => x.type.startsWith('image/')).slice(0, 12)) out.push(await compressImage(f, 1600, 0.75)); if (out.length) s.addPhotos(p.id, out, {}) } catch (e) { s.toast(e.message, 'warn') }
    setBusy(false)
  }
  return (
    <div className="space-y-6">
      {p.compare.length > 0 && <Section title="Before and after">
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{p.compare.map((c) => <div key={c.id}><BeforeAfter before={c.before} after={c.after} beforeLabel={c.beforeLabel} afterLabel={c.afterLabel} alt={c.label} /><p className="mt-1.5 text-sm font-medium">{c.label}</p></div>)}</div>
      </Section>}
      <div className="flex flex-wrap items-center gap-2">
        <select className="field h-10 w-44" value={phase} onChange={(e) => setPhase(e.target.value)} aria-label="Filter by phase"><option>All</option>{[...new Set(all.map((x) => x.phase))].map((x) => <option key={x}>{x}</option>)}</select>
        <select className="field h-10 w-44" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Filter by area"><option>All</option>{[...new Set(all.map((x) => x.area))].map((x) => <option key={x}>{x}</option>)}</select>
        <p className="text-sm text-slate">{list.length} photos, {all.filter((x) => x.clientVisible).length} visible to the client</p>
        <button className="ml-auto btn btn-sm bg-bld text-white hover:bg-bld-dark" disabled={busy} onClick={() => ref.current.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files) }}><Upload className="h-4 w-4" />{busy ? 'Uploading…' : 'Upload photos'}</button>
        <input ref={ref} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { upload(e.target.files); e.target.value = '' }} aria-label="Upload photos" />
      </div>
      <PhotoGrid photos={list} editable />
    </div>
  )
}

// ---------------- punch list (BLD-11)
const NEXT = { Open: 'In progress', 'In progress': 'Ready for check', 'Ready for check': 'Closed' }
export function PunchList({ items, onStatus, compact }) {
  if (!items.length) return <Empty title="No snags" text="Add defects with a photo, location, owner and due date." />
  return (
    <ul className="space-y-2">
      {items.map((x) => (
        <li key={x.id} className={clsx('card p-3 flex gap-3', x.status === 'Closed' && 'opacity-70')}>
          {x.photo && <img src={x.photo} alt="" className="h-16 w-20 rounded-lg object-cover shrink-0" />}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><p className="font-semibold leading-snug">{x.title}</p><PunchStatus s={x.status} /></div>
            <p className="text-sm text-slate">{x.location}. {x.owner}. Due {fmtDate(x.due, { day: 'numeric', month: 'short' })}{x.status !== 'Closed' && x.due < todayKey() && <span className="text-bad font-medium">, overdue</span>}</p>
          </div>
          {x.status !== 'Closed' && <button className={clsx('btn btn-outline btn-sm self-center shrink-0', compact && 'px-2')} onClick={() => onStatus(x.id, NEXT[x.status])}>{NEXT[x.status] === 'Closed' ? 'Close' : NEXT[x.status]}</button>}
        </li>
      ))}
    </ul>
  )
}
export function PunchForm({ projectId, onDone }) {
  const s = useBuild()
  const [v, setV] = useState({ title: '', location: '', owner: '', due: todayKey(), photos: [] })
  const [err, setErr] = useState('')
  const submit = (e) => { e.preventDefault(); if (!v.title.trim() || !v.location.trim()) return setErr('Describe the defect and where it is.'); s.addPunch({ projectId, title: v.title.trim(), location: v.location.trim(), owner: v.owner.trim() || 'Site team', due: v.due, photo: v.photos[0] || null }); setV({ title: '', location: '', owner: '', due: todayKey(), photos: [] }); onDone?.() }
  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field label="Defect" id="pf-t"><input id="pf-t" className="field" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} placeholder="For example: tile chipped near the door" /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Location" id="pf-l"><input id="pf-l" className="field" value={v.location} onChange={(e) => setV({ ...v, location: e.target.value })} /></Field><Field label="Due" id="pf-d"><input id="pf-d" type="date" className="field" value={v.due} onChange={(e) => setV({ ...v, due: e.target.value })} /></Field></div>
      <Field label="Who fixes it" id="pf-o"><input id="pf-o" className="field" list="pf-owners" value={v.owner} onChange={(e) => setV({ ...v, owner: e.target.value })} /><datalist id="pf-owners">{s.subcontractors.map((x) => <option key={x.id} value={x.name} />)}</datalist></Field>
      <PhotoPicker photos={v.photos} onChange={(photos) => setV({ ...v, photos })} max={1} label="Photo" />
      {err && <p className="text-sm text-bad" role="alert">{err}</p>}
      <button className="btn w-full bg-bld text-white hover:bg-bld-dark">Add snag</button>
    </form>
  )
}
export function ProjectPunch({ p }) {
  const s = useBuild()
  const [add, setAdd] = useState(false)
  const items = s.punch.filter((x) => x.projectId === p.id)
  const open = items.filter((x) => x.status !== 'Closed')
  const checklist = [['All snags closed', open.length === 0], ['Final clean done', false], ['Keys, manuals and warranties ready', false], ['Client walkthrough booked', false]]
  return (
    <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
      <div className="space-y-3">
        <div className="flex items-center"><p className="text-[15px]">{open.length} open, {items.length - open.length} closed.</p><button className="ml-auto btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />Add snag</button></div>
        <PunchList items={[...open, ...items.filter((x) => x.status === 'Closed')]} onStatus={(id, st) => { s.setPunch(id, st); s.toast(`Marked ${st.toLowerCase()}.`) }} />
      </div>
      <Section title="Handover checklist"><ul className="space-y-2">{checklist.map(([k, ok]) => <li key={k} className="flex items-center gap-2 text-[15px]"><span className={clsx('grid h-5 w-5 place-items-center rounded-full', ok ? 'bg-ok text-white' : 'border-2 border-line')}>{ok && <CheckCircle2 className="h-3.5 w-3.5" />}</span>{k}</li>)}</ul></Section>
      <Modal open={add} onClose={() => setAdd(false)} title="Add a snag"><PunchForm projectId={p.id} onDone={() => setAdd(false)} /></Modal>
    </div>
  )
}

// ---------------- issues and RFIs (BLD-12)
export function ProjectIssues({ p }) {
  const s = useBuild()
  const [add, setAdd] = useState(false)
  const [ans, setAns] = useState(null)
  const list = s.issues.filter((x) => x.projectId === p.id)
  const cur = list.find((x) => x.id === ans)
  return (
    <div className="space-y-4">
      <div className="flex items-center"><p className="text-[15px]">{list.filter((x) => x.status === 'Open').length} open.</p><button className="ml-auto btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />Raise issue or RFI</button></div>
      {list.length ? <ul className="space-y-3">{list.map((x) => (
        <li key={x.id} className="card p-4">
          <div className="flex flex-wrap items-center gap-2"><Badge tone={x.kind === 'RFI' ? 'blue' : 'amber'}>{x.kind}</Badge><p className="font-semibold">{x.id}: {x.title}</p><Badge tone={{ Open: 'red', Answered: 'blue', Closed: 'green' }[x.status]}>{x.status}</Badge></div>
          <p className="mt-1 text-[15px]">{x.question}</p>
          <p className="mt-1 text-sm text-slate">Raised by {x.raisedBy}, {fmtDateTime(x.createdAt)}. Assigned to {x.assignedTo}. Due {fmtDate(x.due, { day: 'numeric', month: 'short' })}.</p>
          {x.answer && <p className="mt-2 rounded-lg bg-mist/70 px-3 py-2 text-[15px]"><span className="font-semibold">Answer:</span> {x.answer}</p>}
          {x.status !== 'Closed' && <div className="mt-2 flex gap-2"><button className="btn btn-outline btn-sm" onClick={() => setAns(x.id)}>{x.answer ? 'Update answer' : 'Answer'}</button>{x.status === 'Answered' && <button className="btn btn-ghost btn-sm" onClick={() => { s.answerIssue(x.id, null, true); s.toast(`${x.id} closed.`) }}>Close</button>}</div>}
        </li>
      ))}</ul> : <Empty title="No issues or RFIs" />}
      <Modal open={add} onClose={() => setAdd(false)} title="Raise an issue or RFI"><IssueForm projectId={p.id} onDone={() => setAdd(false)} /></Modal>
      <Modal open={!!cur} onClose={() => setAns(null)} title={cur ? `Answer ${cur.id}` : ''}>{cur && <AnswerForm x={cur} onDone={() => setAns(null)} />}</Modal>
    </div>
  )
}
function AnswerForm({ x, onDone }) {
  const s = useBuild()
  const [a, setA] = useState(x.answer || '')
  return <div className="space-y-3"><p className="text-[15px]">{x.question}</p><label htmlFor="ans" className="label">Answer</label><textarea id="ans" rows={4} className="field" value={a} onChange={(e) => setA(e.target.value)} /><div className="flex gap-2 justify-end"><button className="btn btn-outline" onClick={() => { s.answerIssue(x.id, a, true); s.toast('Answered and closed.'); onDone() }} disabled={!a.trim()}>Answer and close</button><button className="btn bg-bld text-white hover:bg-bld-dark" disabled={!a.trim()} onClick={() => { s.answerIssue(x.id, a, false); s.toast('Answer saved.'); onDone() }}>Save answer</button></div></div>
}
function IssueForm({ projectId, onDone }) {
  const s = useBuild()
  const [v, setV] = useState({ kind: 'RFI', title: '', question: '', assignedTo: 'Bilal Rashid', due: todayKey() })
  const [err, setErr] = useState('')
  const submit = (e) => { e.preventDefault(); if (!v.title.trim() || !v.question.trim()) return setErr('Add a title and the question or issue.'); s.addIssue({ projectId, ...v }); onDone() }
  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field label="Type" id="if-k"><select id="if-k" className="field" value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value })}><option value="RFI">RFI (question)</option><option>Issue</option></select></Field>
      <Field label="Title" id="if-t"><input id="if-t" className="field" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></Field>
      <Field label="Details" id="if-q"><textarea id="if-q" rows={3} className="field" value={v.question} onChange={(e) => setV({ ...v, question: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Assign to" id="if-a"><input id="if-a" className="field" list="if-people" value={v.assignedTo} onChange={(e) => setV({ ...v, assignedTo: e.target.value })} /><datalist id="if-people">{s.users.map((u) => <option key={u.id} value={u.name} />)}</datalist></Field><Field label="Answer by" id="if-d"><input id="if-d" type="date" className="field" value={v.due} onChange={(e) => setV({ ...v, due: e.target.value })} /></Field></div>
      {err && <p className="text-sm text-bad" role="alert">{err}</p>}
      <button className="btn w-full bg-bld text-white hover:bg-bld-dark">Raise</button>
    </form>
  )
}
