import { Link, NavLink, useParams } from 'react-router-dom'
import { MapPin, Diamond, ArrowLeft, Printer } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Health, Progress, Section, AiBox, Badge, Ago, Empty } from '../../components/kit'
import { Avatar } from '../../components/ui'
import { BeforeAfter, Walkthrough } from '../../components/media'
import { projectById, health, contractValue, clientById, userById, waitingForClient, billingFor, todayKey, diffDays } from '../../lib/calc'
import { risks } from '../../lib/ai'
import { pkr, fmtDate } from '../../lib/format'
import { ProjectSchedule } from './Schedule'
import { ProjectBudget } from './Budget'
import { ProjectSelections, ProjectApprovals, ProjectChangeOrders } from './Decisions'
import { ProjectLogs, ProjectPhotos, ProjectPunch, ProjectIssues } from './SiteWork'
import { ProjectDocuments, ProjectUpdates, ProjectTeam } from './Docs'

const TABS = [['', 'Overview'], ['schedule', 'Schedule'], ['budget', 'Budget and costs'], ['selections', 'Selections'], ['approvals', 'Approvals'], ['change-orders', 'Change orders'], ['logs', 'Daily logs'], ['photos', 'Photo log'], ['punch', 'Punch list'], ['issues', 'Issues and RFIs'], ['documents', 'Documents'], ['messages', 'Updates and messages'], ['team', 'Team and suppliers'], ['walkthrough', '3D walkthrough']]
const BODY = { '': Overview, schedule: ProjectSchedule, budget: ProjectBudget, selections: ProjectSelections, approvals: ProjectApprovals, 'change-orders': ProjectChangeOrders, logs: ProjectLogs, photos: ProjectPhotos, punch: ProjectPunch, issues: ProjectIssues, documents: ProjectDocuments, messages: ProjectUpdates, team: ProjectTeam, walkthrough: ProjectWalk }

export default function Project() {
  const { id, tab = '' } = useParams()
  const s = useBuild()
  const p = projectById(s, id)
  if (!p) return <Empty title="Project not found" action={<Link to="/projects" className="btn btn-outline">Back to projects</Link>} />
  const h = health(s, p)
  const c = clientById(s, p.clientId)
  const Body = BODY[tab] || Overview
  return (
    <div className="animate-rise">
      <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-slate hover:text-ink mb-3"><ArrowLeft className="h-4 w-4" />Projects</Link>
      <div className="card overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <img src={p.current} alt={`${p.name} today`} className="h-40 md:h-auto md:w-64 object-cover" />
          <div className="flex-1 p-5">
            <div className="flex flex-wrap items-center gap-2"><span className="text-sm text-slate">{p.code}</span><Health h={h.label} /><span className="text-sm text-slate">{p.type}</span></div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-semibold">{p.name}</h1>
            <p className="mt-1 text-slate flex items-center gap-1.5"><MapPin className="h-4 w-4" />{p.address}</p>
            <p className="mt-1 text-sm">Client <span className="font-medium">{c.name}</span>. Manager {userById(s, p.pmId)?.name}, site {userById(s, p.supervisorId)?.name}.</p>
            <dl className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div><dt className="text-xs text-slate">Contract value</dt><dd className="num font-display text-xl font-semibold">{p.contractOriginal ? pkr(contractValue(s, p)) : 'Estimate pending'}</dd></div>
              <div><dt className="text-xs text-slate">Progress</dt><dd className="flex items-center gap-2"><span className="num font-display text-xl font-semibold">{h.sc?.progress ?? 0}%</span><Progress value={h.sc?.progress ?? 0} className="max-w-24" /></dd></div>
              <div><dt className="text-xs text-slate">Handover forecast</dt><dd className={clsx('font-display text-xl font-semibold', h.sc?.slip && 'text-bad')}>{fmtDate(h.sc?.forecastEnd || p.end, { day: 'numeric', month: 'short', year: 'numeric' })}</dd>{h.sc?.slip > 0 && <dd className="text-xs text-bad">{h.sc.slip} days after plan</dd>}</div>
              <div><dt className="text-xs text-slate">Budget forecast</dt><dd className={clsx('num font-display text-xl font-semibold', h.b?.pct > 0 && 'text-brass-dark')}>{h.b ? `${h.b.pct > 0 ? '+' : ''}${h.b.pct.toFixed(1)}%` : '—'}</dd>{h.b && <dd className="text-xs text-slate">{pkr(h.b.forecast)} of {pkr(h.b.budget)}</dd>}</div>
            </dl>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto no-scrollbar border-t border-line px-3" aria-label="Project sections">
          {TABS.map(([k, l]) => <NavLink key={k} to={`/projects/${p.id}${k ? `/${k}` : ''}`} end className={({ isActive }) => clsx('whitespace-nowrap px-3 py-3 text-sm font-medium border-b-2 -mb-px', isActive ? 'border-bld text-ink' : 'border-transparent text-slate hover:text-ink')}>{l}</NavLink>)}
        </nav>
      </div>
      <div className="mt-6"><Body p={p} h={h} /></div>
    </div>
  )
}

function Overview({ p, h }) {
  const s = useBuild()
  const waiting = waitingForClient(s, p.id)
  const rk = risks(s, [p.id])
  const b = billingFor(s, p.id)
  const t0 = todayKey()
  const thisWeek = h.sc ? h.sc.tasks.filter((t) => !t.milestone && t.progress < 100 && t.fStart <= t0 && diffDays(t0, t.fStart) <= 7) : []
  const acts = s.activity.filter((a) => a.ref?.id === p.id).slice(0, 8)
  const team = [userById(s, p.pmId), userById(s, p.supervisorId)].filter(Boolean)
  return (
    <div className="grid xl:grid-cols-[1.4fr_1fr] gap-6 items-start">
      <div className="space-y-6">
        {p.status === 'Planning' && <Section title="Planning stage"><p className="text-[15px]">This project is waiting for the client to approve the estimate. Once approved, convert it into the budget from the estimate page.</p><Link to="/estimates" className="btn btn-outline mt-3">Open estimates</Link></Section>}
        {h.sc && (
          <Section title="Phases" action={<Link to={`/projects/${p.id}/schedule`} className="text-sm font-medium text-bld hover:underline">Full schedule</Link>}>
            <ul className="space-y-3">
              {h.sc.phases.map((ph) => (
                <li key={ph.name} className="grid grid-cols-[1fr_auto] gap-x-4 items-center">
                  <div className="min-w-0"><p className="text-[15px] font-medium flex items-center gap-2">{ph.name}{ph.delay > 0 && ph.progress < 100 && <Badge tone="red">{ph.delay} days late</Badge>}</p><p className="text-xs text-slate">{fmtDate(ph.start, { day: 'numeric', month: 'short' })} to {fmtDate(ph.fEnd, { day: 'numeric', month: 'short' })}</p></div>
                  <span className="num text-sm font-semibold">{ph.progress}%</span>
                  <Progress value={ph.progress} tone={ph.progress >= 100 ? 'ok' : ph.delay ? 'bad' : 'bld'} className="col-span-2 mt-1.5" label={`${ph.name} progress`} />
                </li>
              ))}
            </ul>
          </Section>
        )}
        {p.compare.length > 0 && (
          <Section title="Design and progress">
            <BeforeAfter before={p.compare[0].before} after={p.compare[0].after} beforeLabel={p.compare[0].beforeLabel} afterLabel={p.compare[0].afterLabel} alt={p.compare[0].label} />
            <p className="mt-2 text-sm text-slate">{p.compare[0].label}. Drag the handle to compare. More views on the photo log.</p>
          </Section>
        )}
      </div>
      <div className="space-y-6">
        {rk.length > 0 && (
          <AiBox title="Risk watch for this project">
            <ul className="space-y-2 text-[15px]">{rk.map((r, i) => <li key={i}><span className={clsx('font-semibold', r.severity === 'high' ? 'text-bad' : 'text-brass-dark')}>{r.kind}:</span> {r.text} <span className="block text-sm text-slate">Suggested: {r.action}</span></li>)}</ul>
          </AiBox>
        )}
        <Section title="This week on site">
          {thisWeek.length ? <ul className="space-y-2">{thisWeek.map((t) => <li key={t.id} className="flex items-center justify-between gap-3 text-[15px]"><span>{t.name}</span><span className={clsx('num text-sm font-semibold', t.delay && 'text-bad')}>{t.progress}%</span></li>)}</ul> : <p className="text-slate">No tasks running this week.</p>}
          {h.sc?.nextMilestone && <p className="mt-3 flex items-center gap-2 text-sm"><Diamond className="h-4 w-4 text-brass-dark" /><span>Next milestone: <span className="font-medium">{h.sc.nextMilestone.name}</span>, {fmtDate(h.sc.nextMilestone.fEnd, { day: 'numeric', month: 'short' })}</span></p>}
        </Section>
        <Section title={`Waiting for the client (${waiting.length})`}>
          {waiting.length ? <ul className="space-y-2">{waiting.map((w) => <li key={w.id} className="flex items-start justify-between gap-3 text-[15px]"><span>{w.title}{w.due && <span className="block text-xs text-slate">Due {fmtDate(w.due, { day: 'numeric', month: 'short' })}</span>}</span><Badge tone={/Overdue/.test(w.kind) ? 'red' : 'amber'}>{w.kind}</Badge></li>)}</ul> : <p className="text-slate">Nothing waiting for the client.</p>}
        </Section>
        <Section title="Money">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-slate">Original contract</dt><dd className="num font-semibold">{pkr(p.contractOriginal, { compact: false })}</dd></div>
            <div><dt className="text-slate">Approved changes</dt><dd className="num font-semibold">{pkr(contractValue(s, p) - p.contractOriginal, { compact: false })}</dd></div>
            <div><dt className="text-slate">Paid by client</dt><dd className="num font-semibold text-ok">{pkr(b.paid, { compact: false })}</dd></div>
            <div><dt className="text-slate">Invoiced, not paid</dt><dd className={clsx('num font-semibold', b.overdue && 'text-bad')}>{pkr(b.invoiced, { compact: false })}</dd></div>
          </dl>
          <div className="mt-3 flex gap-2"><Link to={`/print/weekly/${p.id}`} className="btn btn-outline btn-sm"><Printer className="h-4 w-4" />Weekly client report</Link><Link to={`/projects/${p.id}/budget`} className="btn btn-ghost btn-sm">Budget</Link></div>
        </Section>
        <Section title="Team">
          <ul className="space-y-2">{team.map((u) => <li key={u.id} className="flex items-center gap-3"><Avatar agent={u} size={36} /><span><span className="block font-medium">{u.name}</span><span className="text-sm text-slate">{u.title}, {u.phone}</span></span></li>)}</ul>
        </Section>
        <Section title="Activity">
          <ul className="space-y-2.5">{acts.map((a, i) => <li key={i} className="text-[15px] leading-snug">{a.text}<span className="block text-xs text-slate">{a.who}, <Ago at={a.at} /></span></li>)}{!acts.length && <li className="text-slate">No activity yet.</li>}</ul>
        </Section>
      </div>
    </div>
  )
}

function ProjectWalk({ p }) {
  return (
    <div className="space-y-6">
      <Walkthrough rooms={p.tour} title={`${p.name}: planned design`} />
      <p className="text-sm text-slate">The same walkthrough appears on the client portal. It is linked to this project in the 3D Tours studio.</p>
      {p.compare.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          {p.compare.map((c) => <div key={c.id}><BeforeAfter before={c.before} after={c.after} beforeLabel={c.beforeLabel} afterLabel={c.afterLabel} alt={c.label} /><p className="mt-2 text-sm font-medium">{c.label}</p></div>)}
        </div>
      )}
    </div>
  )
}
