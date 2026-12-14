import { Link, useNavigate } from 'react-router-dom'
import { FolderKanban, AlertTriangle, Wallet, BadgeCheck, CalendarClock, Plus, Diamond, ChevronRight } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { Title, Stat, Section, Health, Progress, AiBox, Badge, Ago } from '../../components/kit'
import { health, contractValue, pendingApprovals, clientById, diffDays, todayKey, projectById } from '../../lib/calc'
import { risks } from '../../lib/ai'
import { pkr, fmtDate } from '../../lib/format'

export default function Dashboard() {
  const s = useBuild()
  const nav = useNavigate()
  const active = s.projects.filter((p) => p.status !== 'Completed')
  const hs = active.map((p) => ({ p, h: health(s, p) }))
  const risky = hs.filter((x) => ['At risk', 'Delayed'].includes(x.h.label))
  const pend = pendingApprovals(s)
  const pendCount = pend.logs.length + pend.cosDraft.length + pend.selections.length
  const overdueTasks = s.teamTasks.filter((t) => t.status !== 'Done' && t.due < todayKey())
  const t0 = todayKey()
  const milestones = hs.flatMap(({ p, h }) => (h.sc?.tasks || []).filter((t) => t.milestone && t.progress < 100 && diffDays(t0, t.fEnd) <= 45).map((t) => ({ ...t, project: p }))).sort((a, b) => a.fEnd.localeCompare(b.fEnd))
  const rk = risks(s)
  const me = s.users.find((u) => u.id === s.session.id)
  return (
    <div className="space-y-6 animate-rise">
      <Title title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${me.name.split(' ')[0]}`} text={`${fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}. Here is how every project stands today.`}>
        <Link to="/projects?new=1" className="btn bg-bld text-white hover:bg-bld-dark"><Plus className="h-4 w-4" />New project</Link>
      </Title>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Stat icon={FolderKanban} label="Active projects" value={active.filter((p) => p.status === 'Active').length} sub={`${active.filter((p) => p.status === 'Planning').length} in planning`} to="/projects" />
        <Stat icon={AlertTriangle} label="At risk or delayed" value={risky.length} tone={risky.length ? 'bad' : 'ok'} sub={risky.map((x) => x.p.name.split(' ')[0]).join(', ') || 'All on track'} to="/projects" />
        <Stat icon={Wallet} label="Contract value" value={pkr(active.reduce((a, p) => a + contractValue(s, p), 0))} sub="Including approved changes" to="/reports" />
        <Stat icon={BadgeCheck} label="Waiting for you" value={pendCount} tone={pendCount ? 'warn' : undefined} sub={`${pend.logs.length} logs, ${pend.cosDraft.length} change drafts, ${pend.selections.length} selections`} to="/approvals" />
        <Stat icon={CalendarClock} label="Overdue tasks" value={overdueTasks.length} tone={overdueTasks.length ? 'bad' : undefined} sub={`${pend.cosClient.length + pend.approvals.length} items with clients`} to="/approvals" />
      </div>

      <div className="grid xl:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <Section title="Projects" action={<Link to="/projects" className="text-sm font-medium text-bld hover:underline">All projects</Link>}>
          <ul className="divide-y divide-line -mx-5">
            {hs.map(({ p, h }) => {
              const c = clientById(s, p.clientId)
              return (
                <li key={p.id}>
                  <button onClick={() => nav(`/projects/${p.id}`)} className="w-full text-left px-5 py-4 hover:bg-mist/40 flex gap-4 items-center">
                    <img src={p.cover} alt="" className="hidden sm:block h-16 w-24 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{p.name}</p><Health h={h.label} /><span className="text-xs text-slate">{p.code}</span></div>
                      <p className="text-sm text-slate truncate">{c.name}, {p.city}. {p.stageLabel}</p>
                      {h.sc && p.status === 'Active' && (
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <Progress value={h.sc.progress} tone={h.label === 'Delayed' ? 'bad' : h.label === 'At risk' ? 'warn' : 'bld'} className="max-w-[220px]" label={`${p.name} progress`} />
                          <span className="num text-sm font-semibold">{h.sc.progress}%</span>
                          <span className={clsx('text-xs', h.sc.slip ? 'text-bad font-semibold' : 'text-slate')}>{h.sc.slip ? `+${h.sc.slip} days` : 'On schedule'}</span>
                          <span className={clsx('text-xs', h.b.pct > 0 ? 'text-brass-dark font-semibold' : 'text-slate')}>{h.b.pct > 0 ? `Budget +${h.b.pct.toFixed(1)}%` : 'Within budget'}</span>
                        </div>
                      )}
                      {h.reasons.length > 0 && p.status === 'Active' && h.label !== 'On track' && <p className="mt-1 text-xs text-bad">{h.reasons.slice(0, 2).join('. ')}</p>}
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate shrink-0" />
                  </button>
                </li>
              )
            })}
          </ul>
        </Section>

        <AiBox title="Budget and schedule watch" actions={<span className="text-xs text-slate">Alerts only. Nothing is changed automatically.</span>}>
          {rk.length === 0 ? <p className="text-[15px]">No risks found in the current figures.</p> : (
            <ul className="space-y-3">
              {rk.slice(0, 6).map((r, i) => (
                <li key={i} className="rounded-lg bg-white p-3 border border-line">
                  <div className="flex items-center gap-2 mb-1"><Badge tone={r.severity === 'high' ? 'red' : 'amber'}>{r.kind}</Badge><span className="text-xs text-slate truncate">{projectById(s, r.projectId)?.name}</span></div>
                  <p className="text-[15px] leading-snug">{r.text}</p>
                  <p className="text-sm text-slate mt-0.5">Suggested: {r.action}</p>
                  <Link to={r.link} className="mt-1 inline-block text-sm font-medium text-bld hover:underline">Open</Link>
                </li>
              ))}
              {rk.length > 6 && <li className="text-sm text-slate">{rk.length - 6} more on the projects page.</li>}
            </ul>
          )}
        </AiBox>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <Section title="Waiting for your approval">
          <ul className="space-y-2 text-[15px]">
            {pend.logs.map((l) => <li key={l.id}><Link to="/daily-logs" className="flex items-start justify-between gap-2 rounded-lg p-2 -mx-2 hover:bg-mist"><span>Daily log, {projectById(s, l.projectId).name} <span className="block text-sm text-slate">{l.author}, {fmtDate(l.date, { day: 'numeric', month: 'short' })}</span></span><Badge tone="amber">Log</Badge></Link></li>)}
            {pend.cosDraft.map((c) => <li key={c.id}><Link to={`/change-orders/${c.id}`} className="flex items-start justify-between gap-2 rounded-lg p-2 -mx-2 hover:bg-mist"><span>{c.id}: {c.title}<span className="block text-sm text-slate">{projectById(s, c.projectId).name}, {pkr(c.costImpact, { compact: false })}</span></span><Badge tone="grey">Draft</Badge></Link></li>)}
            {pend.selections.map((x) => <li key={x.id}><Link to={`/projects/${x.projectId}/selections`} className="flex items-start justify-between gap-2 rounded-lg p-2 -mx-2 hover:bg-mist"><span>{x.name}<span className="block text-sm text-slate">{projectById(s, x.projectId).name}, chosen by {x.decidedBy}</span></span><Badge tone="blue">Selection</Badge></Link></li>)}
            {!pendCount && <li className="text-slate">Nothing waiting. Nice work.</li>}
          </ul>
        </Section>
        <Section title="Upcoming milestones">
          <ul className="space-y-3">
            {milestones.slice(0, 6).map((m) => (
              <li key={m.id} className="flex items-start gap-3">
                <Diamond className={clsx('h-4 w-4 mt-1 shrink-0', m.delay ? 'text-bad' : 'text-brass-dark')} />
                <div className="min-w-0"><p className="text-[15px] font-medium leading-snug">{m.name}</p><p className="text-sm text-slate">{m.project.name}, {fmtDate(m.fEnd, { weekday: 'short', day: 'numeric', month: 'short' })}{m.delay ? <span className="text-bad">, {m.delay} days late</span> : ''}</p></div>
              </li>
            ))}
            {!milestones.length && <li className="text-slate">No milestones in the next 45 days.</li>}
          </ul>
        </Section>
        <Section title="Recent activity">
          <ul className="space-y-3">
            {s.activity.slice(0, 7).map((a, i) => (
              <li key={i} className="text-[15px] leading-snug">{a.text}<span className="block text-xs text-slate">{a.who}{a.ref ? `, ${projectById(s, a.ref.id)?.name}` : ''}, <Ago at={a.at} /></span></li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
