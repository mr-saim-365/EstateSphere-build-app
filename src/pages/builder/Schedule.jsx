import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Printer, GanttChart, CalendarDays, List } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Section, Badge, RTable, Progress } from '../../components/kit'
import { Modal, Field } from '../../components/ui'
import { Gantt, TaskCalendar } from '../../components/media'
import { schedule, todayKey, addDays } from '../../lib/calc'
import { fmtDate } from '../../lib/format'

const STATE_TONE = { Done: 'green', Delayed: 'red', 'In progress': 'blue', 'Not started': 'grey' }

export function ProjectSchedule({ p }) {
  const s = useBuild()
  const sc = schedule(s, p.id)
  const [view, setView] = useState('gantt')
  const [task, setTask] = useState(null)
  const [add, setAdd] = useState(false)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-line bg-white p-0.5" role="group" aria-label="Schedule view">
          {[['gantt', 'Timeline', GanttChart], ['calendar', 'Calendar', CalendarDays], ['list', 'List', List]].map(([k, l, I]) => <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className={clsx('flex items-center gap-1.5 h-9 px-3 rounded-md text-sm font-medium', view === k ? 'bg-ink text-white' : 'text-slate hover:text-ink')}><I className="h-4 w-4" />{l}</button>)}
        </div>
        <p className="text-sm text-slate">{sc.tasks.length} tasks, {sc.progress}% complete. {sc.slip ? <span className="text-bad font-semibold">Handover forecast {sc.slip} days late ({fmtDate(sc.forecastEnd)}).</span> : `Handover on track for ${fmtDate(sc.forecastEnd)}.`}</p>
        <div className="ml-auto flex gap-2">
          <Link to={`/print/schedule/${p.id}`} className="btn btn-outline btn-sm"><Printer className="h-4 w-4" />Schedule report</Link>
          <button className="btn btn-sm bg-bld text-white hover:bg-bld-dark" onClick={() => setAdd(true)}><Plus className="h-4 w-4" />Add task</button>
        </div>
      </div>
      {sc.delayed.length > 0 && (
        <div className="rounded-xl border border-bad/30 bg-bad/5 p-4 text-[15px]">
          <p className="font-semibold text-bad">Delay flags</p>
          <ul className="mt-1 space-y-0.5">{sc.delayed.filter((t) => !t.milestone).map((t) => <li key={t.id}><button className="underline underline-offset-2 hover:text-bad" onClick={() => setTask(t)}>{t.name}</button>: {t.delay} days behind. Forecast {fmtDate(t.fEnd, { day: 'numeric', month: 'short' })}, planned {fmtDate(t.plannedEnd, { day: 'numeric', month: 'short' })}.</li>)}</ul>
        </div>
      )}
      <Section>
        {view === 'gantt' && <div className="-mx-5"><Gantt sc={sc} onTask={setTask} /></div>}
        {view === 'calendar' && <TaskCalendar sc={sc} onTask={setTask} />}
        {view === 'list' && <div className="-mx-5 -my-5"><RTable rows={sc.tasks} onRow={setTask} columns={[
          { h: 'Task', cell: (t) => <span><span className="font-medium">{t.name}</span><span className="block text-xs text-slate">{t.phase}</span></span> },
          { h: 'Planned', cell: (t) => `${fmtDate(t.plannedStart, { day: 'numeric', month: 'short' })} – ${fmtDate(t.plannedEnd, { day: 'numeric', month: 'short' })}` },
          { h: 'Actual or forecast', cell: (t) => `${fmtDate(t.fStart, { day: 'numeric', month: 'short' })} – ${fmtDate(t.fEnd, { day: 'numeric', month: 'short' })}` },
          { h: 'Progress', cell: (t) => <span className="flex items-center gap-2 w-28"><Progress value={t.progress} tone={t.state === 'Delayed' ? 'bad' : t.progress >= 100 ? 'ok' : 'bld'} /><span className="num text-sm">{t.progress}%</span></span> },
          { h: 'Status', cell: (t) => <Badge tone={STATE_TONE[t.state]}>{t.state === 'Delayed' ? `${t.delay} days late` : t.state}</Badge> },
        ]} /></div>}
      </Section>
      <TaskEditor task={task} sc={sc} onClose={() => setTask(null)} />
      <AddTask open={add} p={p} sc={sc} onClose={() => setAdd(false)} />
    </div>
  )
}

function TaskEditor({ task, sc, onClose }) {
  const s = useBuild()
  const t = task && sc.tasks.find((x) => x.id === task.id)
  const [pg, setPg] = useState(null)
  if (!t) return null
  const val = pg ?? t.progress
  const deps = t.deps.map((d) => sc.tasks.find((x) => x.id === d)?.name).filter(Boolean)
  const save = () => { s.updateTask(t.id, { progress: val }); s.toast('Progress saved. Forecast updated.'); setPg(null); onClose() }
  return (
    <Modal open onClose={() => { setPg(null); onClose() }} title={t.name}>
      <div className="space-y-4 text-[15px]">
        <div className="flex flex-wrap gap-2"><Badge tone={STATE_TONE[t.state]}>{t.state === 'Delayed' ? `${t.delay} days late` : t.state}</Badge><Badge tone="grey">{t.phase}</Badge>{t.milestone && <Badge tone="amber">Milestone</Badge>}</div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-slate">Planned</dt><dd>{fmtDate(t.plannedStart)} to {fmtDate(t.plannedEnd)}</dd></div>
          <div><dt className="text-slate">{t.progress >= 100 ? 'Actual' : 'Forecast'}</dt><dd className={clsx(t.delay && 'text-bad font-semibold')}>{fmtDate(t.fStart)} to {fmtDate(t.fEnd)}</dd></div>
          {t.actualStart && <div><dt className="text-slate">Started</dt><dd>{fmtDate(t.actualStart)}</dd></div>}
          {t.assignee && <div><dt className="text-slate">Assigned to</dt><dd>{t.assignee}</dd></div>}
          {deps.length > 0 && <div className="col-span-2"><dt className="text-slate">Starts after</dt><dd>{deps.join(', ')}</dd></div>}
        </dl>
        <div>
          <label htmlFor="tk-pg" className="label">Progress: <span className="num">{val}%</span></label>
          <input id="tk-pg" type="range" min="0" max="100" step="5" value={val} onChange={(e) => setPg(+e.target.value)} className="w-full accent-[var(--color-bld)]" />
          <div className="mt-2 flex flex-wrap gap-1.5">{[0, 25, 50, 75, 100].map((n) => <button key={n} type="button" className={clsx('chip h-7 text-xs', val === n && 'bg-ink text-white')} onClick={() => setPg(n)}>{n === 100 ? 'Done' : `${n}%`}</button>)}</div>
          <p className="mt-2 text-xs text-slate">The forecast and delay flags update from progress. Setting 100% records today as the actual finish date.</p>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={t.clientVisible} onChange={(e) => s.updateTask(t.id, { clientVisible: e.target.checked })} />Show on the client timeline</label>
        <div className="flex gap-2 justify-end"><button className="btn btn-outline" onClick={() => { setPg(null); onClose() }}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark" onClick={save}>Save progress</button></div>
      </div>
    </Modal>
  )
}

function AddTask({ open, p, sc, onClose }) {
  const s = useBuild()
  const blank = () => ({ name: '', phase: sc.phases.find((x) => x.progress < 100)?.name || sc.phases[0]?.name || 'General', plannedStart: todayKey(), plannedEnd: addDays(todayKey(), 7), dep: '', milestone: false })
  const [v, setV] = useState(blank)
  const [err, setErr] = useState('')
  if (!open) return null
  const submit = (e) => {
    e.preventDefault()
    if (!v.name.trim()) return setErr('Name the task.')
    if (v.plannedEnd < v.plannedStart) return setErr('The end date must be on or after the start date.')
    s.addTask({ projectId: p.id, name: v.name.trim(), phase: v.phase, plannedStart: v.plannedStart, plannedEnd: v.milestone ? v.plannedStart : v.plannedEnd, deps: v.dep ? [v.dep] : [], milestone: v.milestone })
    s.toast('Task added to the schedule.'); setV(blank()); onClose()
  }
  return (
    <Modal open onClose={onClose} title="Add a task">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Task name" id="at-n" error={err}><input id="at-n" className="field" value={v.name} onChange={(e) => { setV({ ...v, name: e.target.value }); setErr('') }} /></Field>
        <Field label="Phase" id="at-ph"><select id="at-ph" className="field" value={v.phase} onChange={(e) => setV({ ...v, phase: e.target.value })}>{sc.phases.map((x) => <option key={x.name}>{x.name}</option>)}</select></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start" id="at-s"><input id="at-s" type="date" className="field" value={v.plannedStart} onChange={(e) => setV({ ...v, plannedStart: e.target.value })} /></Field>
          {!v.milestone && <Field label="End" id="at-e"><input id="at-e" type="date" className="field" value={v.plannedEnd} onChange={(e) => setV({ ...v, plannedEnd: e.target.value })} /></Field>}
        </div>
        <Field label="Starts after (optional)" id="at-d"><select id="at-d" className="field" value={v.dep} onChange={(e) => setV({ ...v, dep: e.target.value })}><option value="">No dependency</option>{sc.tasks.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.milestone} onChange={(e) => setV({ ...v, milestone: e.target.checked })} />This is a milestone</label>
        <div className="flex gap-2 justify-end"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn bg-bld text-white hover:bg-bld-dark">Add task</button></div>
      </form>
    </Modal>
  )
}
