import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Diamond, CalendarRange, Images, Palette, BadgeCheck, Wallet, FolderOpen, MessageSquare, Box, CheckCircle2, Circle, Send, Sparkles, ArrowLeft, Paperclip, Clock } from 'lucide-react'
import clsx from 'clsx'
import { useBuild } from '../../store'
import { useCurrentProject } from '../../components/Shell'
import { Title, Section, Progress, Badge, Empty, CoStatus, ApprovalStatus, InvStatus, AiBox } from '../../components/kit'
import { Modal } from '../../components/ui'
import { BeforeAfter, Walkthrough, Lightbox, Gantt } from '../../components/media'
import { schedule, waitingForClient, contractValue, billingFor, clientById, userById, selectionImpact, estimateTotals, todayKey, diffDays } from '../../lib/calc'
import { clientAnswer, CLIENT_QUESTIONS } from '../../lib/ai'
import { pkr, fmtDate, fmtDateTime, ago } from '../../lib/format'
import { SelectionCard, ApprovalCard } from '../builder/Decisions'
import { DocList, UpdatePost } from '../builder/Docs'

const d = (k, o = { weekday: 'short', day: 'numeric', month: 'short' }) => fmtDate(k, o)
const KIND_ICON = { Approval: BadgeCheck, 'Change order': BadgeCheck, Selection: Palette, Estimate: Wallet, Invoice: Wallet, 'Overdue invoice': Wallet }

function useP() { return useCurrentProject() }

export function ClientHome() {
  const s = useBuild()
  const p = useP()
  if (!p) return <Empty title="No project yet" />
  const c = clientById(s, p.clientId)
  const sc = schedule(s, p.id)
  const waiting = waitingForClient(s, p.id)
  const photos = s.photos.filter((x) => x.projectId === p.id && x.clientVisible).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const up = s.updates.find((u) => u.projectId === p.id)
  const pm = userById(s, p.pmId)
  if (p.status === 'Planning') {
    const est = s.estimates.find((e) => e.projectId === p.id && e.status !== 'Draft')
    return (
      <div className="space-y-6 animate-rise">
        <Title title={`Welcome, ${c.short}`} text={`${p.name}. Planned start ${d(p.start, { day: 'numeric', month: 'long' })}.`} />
        <div className="card overflow-hidden md:flex"><img src={p.cover} alt="" className="md:w-1/2 aspect-[3/2] object-cover" /><div className="p-6"><Badge tone="amber">Estimate ready</Badge><h2 className="mt-2 text-2xl font-semibold">Your renovation quote</h2>{est ? <><p className="mt-2 text-slate">{pm.name} has prepared {est.id}, version {est.version}. Total <span className="num font-semibold text-ink">{pkr(estimateTotals(est).total, { compact: false })}</span>.</p><Link to={`/client/estimate/${est.id}`} className="btn bg-bld text-white hover:bg-bld-dark mt-4">Review the estimate<ArrowRight className="h-4 w-4" /></Link></> : <p className="mt-2 text-slate">Your project manager is preparing the estimate.</p>}</div></div>
        <Section title="What happens next"><ol className="space-y-2 text-[15px] list-decimal pl-5"><li>Review the estimate and ask any questions in Messages.</li><li>Approve it here. Your approval is recorded with the date and time.</li><li>We confirm the start date and your project timeline appears here.</li></ol></Section>
      </div>
    )
  }
  return (
    <div className="space-y-6 animate-rise">
      <Title title={`Welcome back, ${c.short}`} text={`${p.name}. Here is where your project stands today.`} />
      <div className="card overflow-hidden">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="relative"><img src={p.current} alt={`${p.name} today`} className="h-full w-full object-cover aspect-[3/2] md:aspect-auto" /><span className="absolute left-3 top-3 rounded-md bg-ink/75 px-2 py-1 text-xs font-semibold text-white">Latest photo</span></div>
          <div className="p-6">
            <p className="text-sm text-slate">Overall progress</p>
            <div className="flex items-end gap-3"><p className="num font-display text-5xl font-semibold">{sc.progress}%</p><p className="pb-2 text-slate">{p.stageLabel}</p></div>
            <Progress value={sc.progress} className="mt-2 h-3" label="Overall progress" />
            {sc.nextMilestone && <div className="mt-5 rounded-xl bg-mist/70 p-4"><p className="text-sm text-slate flex items-center gap-1.5"><Diamond className="h-4 w-4 text-brass-dark" />Next milestone</p><p className="font-semibold text-lg">{sc.nextMilestone.name}</p><p className="text-[15px]">{d(sc.nextMilestone.fEnd, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>}
            <p className="mt-4 text-[15px]">Handover: <span className="font-semibold">{d(sc.forecastEnd, { day: 'numeric', month: 'long', year: 'numeric' })}</span>{sc.slip > 0 && <span className="block text-sm text-bad">{sc.slip} days later than planned. Your project manager will explain the plan in your next update.</span>}</p>
          </div>
        </div>
      </div>
      <Section title={waiting.length ? `Waiting for you (${waiting.length})` : 'Waiting for you'}>
        {waiting.length ? <ul className="divide-y divide-line -mx-5">{waiting.map((w) => { const I = KIND_ICON[w.kind] || BadgeCheck; return (
          <li key={w.id}><Link to={w.to} className="flex items-center gap-3 px-5 py-3 hover:bg-mist/40">
            <span className={clsx('grid h-10 w-10 place-items-center rounded-full shrink-0', /Overdue/.test(w.kind) ? 'bg-bad/10 text-bad' : 'bg-bld-light text-bld')}><I className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1"><span className="block font-medium">{w.title}</span><span className="text-sm text-slate">{w.kind}{w.due ? `, by ${d(w.due)}` : w.at ? `, sent ${ago(w.at)}` : ''}</span></span>
            <ArrowRight className="h-5 w-5 text-slate" />
          </Link></li>) })}</ul> : <p className="text-[15px] flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-ok" />Nothing needs your attention. We will let you know when something does.</p>}
      </Section>
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        <div className="space-y-4">
          <div className="flex items-center justify-between"><h2 className="font-sans text-lg font-semibold">Latest update</h2><Link to="/client/photos" className="text-sm font-medium text-bld hover:underline">All updates</Link></div>
          {up ? <UpdatePost u={up} /> : <Empty title="No updates yet" />}
        </div>
        <div className="space-y-6">
          <Section title="Latest photos" action={<Link to="/client/photos" className="text-sm font-medium text-bld hover:underline">Gallery</Link>}>
            <div className="grid grid-cols-3 gap-2">{photos.map((ph) => <img key={ph.id} src={ph.src} alt={ph.caption} className="aspect-square w-full rounded-lg object-cover" />)}</div>
          </Section>
          <Section title="Quick links">
            <ul className="grid grid-cols-2 gap-2">{[['/client/timeline', 'Timeline', CalendarRange], ['/client/budget', 'Budget', Wallet], ['/client/documents', 'Documents', FolderOpen], ['/client/walkthrough', '3D walkthrough', Box], ['/client/selections', 'Selections', Palette], ['/client/messages', 'Ask a question', MessageSquare]].map(([to, l, I]) => <li key={to}><Link to={to} className="flex items-center gap-2 rounded-lg border border-line p-3 text-sm font-medium hover:border-ink/40"><I className="h-4 w-4 text-bld" />{l}</Link></li>)}</ul>
          </Section>
          <Section title="Your project team"><p className="font-medium">{pm.name}</p><p className="text-sm text-slate">{pm.title}, {pm.phone}</p></Section>
        </div>
      </div>
    </div>
  )
}

export function ClientTimeline() {
  const s = useBuild()
  const p = useP()
  const [view, setView] = useState('simple')
  const sc = schedule(s, p.id)
  const t0 = todayKey()
  return (
    <div className="space-y-6 animate-rise">
      <Title title="Timeline" text={`${sc.progress}% complete. Handover ${d(sc.forecastEnd, { day: 'numeric', month: 'long', year: 'numeric' })}.`}>
        <div className="flex rounded-lg border border-line bg-white p-0.5"><button onClick={() => setView('simple')} aria-pressed={view === 'simple'} className={clsx('h-9 px-3 rounded-md text-sm font-medium', view === 'simple' ? 'bg-ink text-white' : 'text-slate')}>Phases</button><button onClick={() => setView('chart')} aria-pressed={view === 'chart'} className={clsx('h-9 px-3 rounded-md text-sm font-medium', view === 'chart' ? 'bg-ink text-white' : 'text-slate')}>Chart</button></div>
      </Title>
      {view === 'chart' ? <Section><div className="-mx-5"><Gantt sc={sc} compact clientMode /></div></Section> : (
        <ol className="relative border-l-2 border-line ml-3 space-y-6">
          {sc.phases.map((ph) => {
            const done = ph.progress >= 100
            const now = !done && ph.start <= t0
            return (
              <li key={ph.name} className="pl-6 relative">
                <span className={clsx('absolute -left-[11px] top-1 grid h-5 w-5 place-items-center rounded-full', done ? 'bg-ok text-white' : now ? 'bg-bld text-white ring-4 ring-bld/20' : 'bg-white border-2 border-line')}>{done ? <CheckCircle2 className="h-3.5 w-3.5" /> : now ? <Clock className="h-3 w-3" /> : null}</span>
                <div className="card p-4">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-sans font-semibold">{ph.name}</h3><Badge tone={done ? 'green' : now ? 'blue' : 'grey'}>{done ? 'Done' : now ? 'Happening now' : 'Coming up'}</Badge>{ph.delay > 0 && !done && <Badge tone="red">{ph.delay} days behind</Badge>}</div>
                  <p className="text-sm text-slate">{d(ph.start, { day: 'numeric', month: 'short' })} to {d(ph.fEnd, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  {now && <Progress value={ph.progress} className="mt-2" label={`${ph.name} progress`} />}
                  <ul className="mt-2 space-y-1 text-[15px]">{ph.tasks.filter((t) => t.clientVisible).map((t) => <li key={t.id} className="flex items-start gap-2">{t.progress >= 100 ? <CheckCircle2 className="h-4 w-4 mt-0.5 text-ok shrink-0" /> : t.milestone ? <Diamond className="h-4 w-4 mt-0.5 text-brass-dark shrink-0" /> : <Circle className="h-4 w-4 mt-0.5 text-slate/50 shrink-0" />}<span>{t.name}{t.progress > 0 && t.progress < 100 && <span className="text-slate">, {t.progress}%</span>}{t.milestone && <span className="text-slate">, {d(t.fEnd, { day: 'numeric', month: 'short' })}</span>}</span></li>)}</ul>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

export function ClientPhotos() {
  const s = useBuild()
  const p = useP()
  const [lb, setLb] = useState(null)
  const photos = s.photos.filter((x) => x.projectId === p.id && x.clientVisible).sort((a, b) => b.date.localeCompare(a.date))
  const ups = s.updates.filter((u) => u.projectId === p.id)
  const logs = s.dailyLogs.filter((l) => l.projectId === p.id && l.shared && l.status === 'Approved').sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div className="space-y-8 animate-rise">
      <Title title="Photos and updates" text="Weekly updates from your project team, site reports and the photo gallery." />
      {p.compare.length > 0 && <Section title="Then and now"><div className="grid md:grid-cols-2 gap-4">{p.compare.slice(0, 2).map((c) => <div key={c.id}><BeforeAfter before={c.before} after={c.after} beforeLabel={c.beforeLabel} afterLabel={c.afterLabel} alt={c.label} /><p className="mt-1.5 text-sm font-medium">{c.label}</p></div>)}</div></Section>}
      <section><h2 className="font-sans text-lg font-semibold mb-3">Gallery</h2>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">{photos.map((ph, i) => <li key={ph.id}><button onClick={() => setLb(i)} className="block w-full text-left"><img src={ph.src} alt={ph.caption} className="aspect-[4/3] w-full rounded-xl object-cover" loading="lazy" /><p className="mt-1 text-sm leading-snug line-clamp-2">{ph.caption}</p><p className="text-xs text-slate">{d(ph.date, { day: 'numeric', month: 'short' })}</p></button></li>)}</ul>
      </section>
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
        <section className="space-y-4"><h2 className="font-sans text-lg font-semibold">Weekly updates</h2>{ups.length ? ups.map((u) => <UpdatePost key={u.id} u={u} />) : <Empty title="No updates yet" />}</section>
        <section className="space-y-3"><h2 className="font-sans text-lg font-semibold">Site reports</h2>{logs.length ? logs.map((l) => <article key={l.id} className="card p-4 text-[15px]"><p className="text-sm text-slate">{d(l.date, { weekday: 'long', day: 'numeric', month: 'short' })}. {l.weather}{l.temp ? `, ${l.temp}°C` : ''}. {l.crew} people on site.</p><p className="mt-1 leading-relaxed">{l.workDone}</p>{l.photos?.[0] && <img src={l.photos[0]} alt="Site photo" className="mt-2 aspect-[16/9] w-full rounded-lg object-cover" />}</article>) : <p className="text-slate">Shared site reports appear here.</p>}</section>
      </div>
      <Lightbox items={photos.map((x) => ({ src: x.src, caption: x.caption, sub: `${x.area}, ${d(x.date, { day: 'numeric', month: 'long', year: 'numeric' })}` }))} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </div>
  )
}

export function ClientSelections() {
  const s = useBuild()
  const p = useP()
  const [pick, setPick] = useState(null)
  const list = s.selections.filter((x) => x.projectId === p.id).sort((a, b) => (a.status === 'Pending' ? -1 : 1) - (b.status === 'Pending' ? -1 : 1))
  const impact = list.reduce((a, x) => a + selectionImpact(x), 0)
  useEffect(() => { const h = window.location.hash.slice(1); if (h) setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: 'smooth' }), 200) }, [])
  return (
    <div className="space-y-4 animate-rise">
      <Title title="Selections" text={`Choose your finishes before each deadline so they can be ordered on time. Net effect of your choices so far: ${impact >= 0 ? '+' : '−'}${pkr(Math.abs(impact), { compact: false })} against the allowances.`} />
      {list.length ? list.map((x) => <SelectionCard key={x.id} x={x} client onChoose={(o) => setPick({ x, o })} />) : <Empty title="Nothing to choose yet" />}
      <Modal open={!!pick} onClose={() => setPick(null)} title="Confirm your choice">
        {pick && <div className="space-y-4 text-[15px]">
          <p>You are choosing <span className="font-semibold">{pick.o.name}</span> for {pick.x.name.toLowerCase()}.</p>
          <dl className="rounded-xl bg-mist/70 p-4 space-y-1.5">
            <div className="flex justify-between"><dt>Price</dt><dd className="num">{pkr(pick.o.price, { compact: false })}</dd></div>
            <div className="flex justify-between"><dt>Allowance in your contract</dt><dd className="num">{pkr(pick.x.allowance, { compact: false })}</dd></div>
            <div className="flex justify-between font-semibold border-t border-line pt-1.5"><dt>Budget impact</dt><dd className={clsx('num', pick.o.price > pick.x.allowance ? 'text-brass-dark' : 'text-ok')}>{pick.o.price >= pick.x.allowance ? '+' : '−'}{pkr(Math.abs(pick.o.price - pick.x.allowance), { compact: false })}</dd></div>
          </dl>
          <p className="text-sm text-slate">Your project manager confirms the choice and orders it. You can change your mind until then.</p>
          <div className="flex gap-2"><button className="btn btn-outline flex-1" onClick={() => setPick(null)}>Back</button><button className="btn bg-bld text-white hover:bg-bld-dark flex-1" onClick={() => { s.chooseOption(pick.x.id, pick.o.id); s.toast('Choice sent to your project manager.'); setPick(null) }}>Confirm choice</button></div>
        </div>}
      </Modal>
    </div>
  )
}

export function ClientApprovals() {
  const s = useBuild()
  const p = useP()
  const nav = useNavigate()
  const cos = s.changeOrders.filter((c) => c.projectId === p.id && c.status !== 'Draft').sort((a, b) => (a.status === 'Sent' ? -1 : 1) - (b.status === 'Sent' ? -1 : 1))
  const aps = s.approvals.filter((a) => a.projectId === p.id).sort((a, b) => (a.status === 'Pending' ? -1 : 1) - (b.status === 'Pending' ? -1 : 1))
  return (
    <div className="space-y-6 animate-rise">
      <Title title="Approvals and changes" text="Every decision you make here is saved with your name, the date and the time." />
      <Section title="Change orders">
        {cos.length ? <ul className="divide-y divide-line -mx-5">{cos.map((c) => <li key={c.id}><button onClick={() => nav(`/client/change-orders/${c.id}`)} className="w-full text-left px-5 py-3 hover:bg-mist/40 flex items-center gap-3"><span className="min-w-0 flex-1"><span className="block font-medium">{c.title}</span><span className="text-sm text-slate">{c.id}. {pkr(c.costImpact, { compact: false })}{c.daysImpact ? `, ${c.daysImpact} days` : ''}</span></span><CoStatus s={c.status} /></button></li>)}</ul> : <p className="text-slate">No change orders.</p>}
      </Section>
      <Section title="Approvals">
        {aps.length ? <ul className="divide-y divide-line -mx-5">{aps.map((a) => <li key={a.id}><button onClick={() => nav(`/client/approvals/${a.id}`)} className="w-full text-left px-5 py-3 hover:bg-mist/40 flex items-center gap-3"><span className="min-w-0 flex-1"><span className="block font-medium">{a.title}</span><span className="text-sm text-slate">{a.type}, requested {ago(a.requestedAt)}</span></span><ApprovalStatus s={a.status} /></button></li>)}</ul> : <p className="text-slate">No approvals.</p>}
      </Section>
    </div>
  )
}

export function ClientApproval() {
  const { id } = useParams()
  const s = useBuild()
  const a = s.approvals.find((x) => x.id === id)
  if (!a || a.projectId !== useP()?.id) return <Empty title="Not found" action={<Link to="/client/approvals" className="btn btn-outline">Back</Link>} />
  return <div className="space-y-4 animate-rise max-w-3xl"><Link to="/client/approvals" className="inline-flex items-center gap-1 text-sm text-slate hover:text-ink"><ArrowLeft className="h-4 w-4" />Approvals</Link><ApprovalCard a={a} client /></div>
}

export function ClientChangeOrder() {
  const { id } = useParams()
  const s = useBuild()
  const p = useP()
  const [reason, setReason] = useState('')
  const [q, setQ] = useState('')
  const [confirm, setConfirm] = useState(null)
  const c = s.changeOrders.find((x) => x.id === id)
  if (!c || c.projectId !== p?.id || c.status === 'Draft') return <Empty title="Not found" action={<Link to="/client/approvals" className="btn btn-outline">Back</Link>} />
  const cv = contractValue(s, p)
  const sc = schedule(s, p.id)
  const task = sc.tasks.find((t) => t.id === c.taskId)
  return (
    <div className="space-y-6 animate-rise max-w-3xl">
      <Link to="/client/approvals" className="inline-flex items-center gap-1 text-sm text-slate hover:text-ink"><ArrowLeft className="h-4 w-4" />Approvals and changes</Link>
      <Title title={c.title} text={`Change order ${c.id}. ${c.reason}.`}><CoStatus s={c.status} /></Title>
      {c.clientSummary && <AiBox title="In plain words"><p className="text-[15px]">{c.clientSummary}</p></AiBox>}
      <Section title="What changes"><p className="text-[15px] leading-relaxed">{c.description}</p>{c.attachments?.length > 0 && <ul className="mt-2 flex gap-2">{c.attachments.map((f) => <li key={f} className="chip h-7 text-xs"><Paperclip className="h-3.5 w-3.5" />{f}</li>)}</ul>}</Section>
      <Section title="Cost and time">
        <dl className="grid sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-mist/70 p-4"><dt className="text-sm text-slate">Adds to your contract</dt><dd className="num font-display text-2xl font-semibold">{pkr(c.costImpact, { compact: false })}</dd></div>
          <div className="rounded-xl bg-mist/70 p-4"><dt className="text-sm text-slate">Adds to the time</dt><dd className="font-display text-2xl font-semibold">{c.daysImpact ? `${c.daysImpact} day${c.daysImpact === 1 ? '' : 's'}` : 'None'}</dd>{task && <dd className="text-sm text-slate">On {task.name.toLowerCase()}</dd>}</div>
          <div className="rounded-xl bg-mist/70 p-4"><dt className="text-sm text-slate">{c.status === 'Approved' ? 'Contract now' : 'Contract if approved'}</dt><dd className="num font-display text-2xl font-semibold">{pkr(c.status === 'Approved' ? cv : cv + (c.status === 'Sent' ? c.costImpact : 0), { compact: false })}</dd><dd className="text-sm text-slate">{c.status === 'Approved' ? 'Including this change' : `Today ${pkr(cv, { compact: false })}`}</dd></div>
        </dl>
      </Section>
      {c.comments.length > 0 && <Section title="Questions and answers"><ul className="space-y-2">{c.comments.map((x, i) => <li key={i} className="text-[15px]"><span className="font-semibold">{x.who}</span> <span className="text-xs text-slate">{fmtDateTime(x.at)}</span><p>{x.text}</p></li>)}</ul></Section>}
      {c.status === 'Sent' ? (
        <Section title="Your decision">
          <div className="flex gap-2 mb-4"><label htmlFor="cq" className="sr-only">Ask a question</label><input id="cq" className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask a question before deciding (optional)" /><button className="btn btn-outline" disabled={!q.trim()} onClick={() => { s.commentChangeOrder(c.id, q.trim()); setQ(''); s.toast('Question sent to your project manager.') }}>Ask</button></div>
          <div className="flex flex-col sm:flex-row gap-2"><button className="btn bg-ok text-white hover:bg-ok/90 sm:flex-1" onClick={() => setConfirm('Approved')}><CheckCircle2 className="h-4 w-4" />Approve this change</button><button className="btn btn-outline sm:flex-1" onClick={() => setConfirm('Rejected')}>Reject</button></div>
        </Section>
      ) : <p className="rounded-xl bg-mist/70 px-4 py-3 text-[15px]">{c.status} by <span className="font-semibold">{c.decidedBy}</span> on {fmtDateTime(c.decidedAt)}.{c.status === 'Approved' && ' Your contract value and timeline have been updated.'}</p>}
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirm === 'Approved' ? 'Approve this change?' : 'Reject this change?'}>
        <div className="space-y-4 text-[15px]">
          {confirm === 'Approved' ? <p>Your contract goes from {pkr(cv, { compact: false })} to <span className="font-semibold num">{pkr(cv + c.costImpact, { compact: false })}</span>{c.daysImpact ? ` and the work takes ${c.daysImpact} more day${c.daysImpact === 1 ? '' : 's'}` : ''}. Your approval is recorded with your name and the time.</p>
            : <><p>Please tell the team why, so they can suggest another way.</p><label htmlFor="rj" className="sr-only">Reason</label><textarea id="rj" rows={3} className="field" value={reason} onChange={(e) => setReason(e.target.value)} /></>}
          <div className="flex gap-2"><button className="btn btn-outline flex-1" onClick={() => setConfirm(null)}>Back</button><button className={clsx('btn flex-1 text-white', confirm === 'Approved' ? 'bg-ok hover:bg-ok/90' : 'bg-bad hover:bg-bad/90')} disabled={confirm === 'Rejected' && !reason.trim()} onClick={() => { s.decideChangeOrder(c.id, confirm, confirm === 'Rejected' ? reason.trim() : ''); setConfirm(null); setReason('') }}>{confirm === 'Approved' ? 'Yes, approve' : 'Reject'}</button></div>
        </div>
      </Modal>
    </div>
  )
}

export function ClientBudget() {
  const s = useBuild()
  const p = useP()
  const b = billingFor(s, p.id)
  const cv = contractValue(s, p)
  const cos = s.changeOrders.filter((c) => c.projectId === p.id && c.status === 'Approved')
  const sels = s.selections.filter((x) => x.projectId === p.id && x.chosenId)
  const seg = [['Paid', b.paid, 'bg-ok'], ['Invoiced', b.invoiced, 'bg-brass'], ['Still to come', Math.max(0, cv - b.paid - b.invoiced), 'bg-line']]
  return (
    <div className="space-y-6 animate-rise">
      <Title title="Budget and payments" text="Your contract, approved changes and the payment schedule." />
      <Section>
        <div className="grid sm:grid-cols-3 gap-4">
          <div><p className="text-sm text-slate">Contract value</p><p className="num font-display text-3xl font-semibold">{pkr(cv)}</p><p className="text-sm text-slate">{pkr(p.contractOriginal)} original + {pkr(cv - p.contractOriginal)} changes</p></div>
          <div><p className="text-sm text-slate">Paid so far</p><p className="num font-display text-3xl font-semibold text-ok">{pkr(b.paid)}</p><p className="text-sm text-slate">{Math.round((b.paid / cv) * 100)}% of the contract</p></div>
          <div><p className="text-sm text-slate">Invoiced, to pay</p><p className={clsx('num font-display text-3xl font-semibold', b.overdue && 'text-bad')}>{pkr(b.invoiced)}</p>{b.overdue > 0 && <p className="text-sm text-bad">{pkr(b.overdue)} overdue</p>}</div>
        </div>
        <div className="mt-5 flex h-4 overflow-hidden rounded-full" role="img" aria-label={seg.map(([k, v]) => `${k} ${pkr(v)}`).join(', ')}>{seg.map(([k, v, c]) => <div key={k} className={c} style={{ width: `${(v / cv) * 100}%` }} />)}</div>
        <div className="mt-2 flex flex-wrap gap-4 text-sm">{seg.map(([k, v, c]) => <span key={k} className="flex items-center gap-1.5"><span className={clsx('h-3 w-3 rounded', c)} />{k} {pkr(v)}</span>)}</div>
      </Section>
      <Section title="Payment schedule">
        <ul className="divide-y divide-line -mx-5">{b.rows.map((r) => <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3"><span className="min-w-0 basis-full sm:basis-0 sm:flex-1"><span className="block font-medium">{r.name}</span><span className="text-sm text-slate">{r.pct ? `${r.pct}% of the contract. ` : ''}{r.status === 'Paid' ? 'Paid' : `Due ${d(r.due, { day: 'numeric', month: 'short', year: 'numeric' })}`}{r.invoiceNo ? `, ${r.invoiceNo}` : ''}</span></span><span className="num font-semibold sm:ml-0 mr-auto sm:mr-0">{pkr(r.amount, { compact: false })}</span><InvStatus s={r.status} /></li>)}</ul>
        <p className="mt-4 text-xs text-slate">Payments shown here are records. Pay by bank transfer as stated on your invoice.</p>
      </Section>
      <div className="grid md:grid-cols-2 gap-6">
        <Section title="Approved changes">{cos.length ? <ul className="space-y-2 text-[15px]">{cos.map((c) => <li key={c.id} className="flex justify-between gap-3"><Link to={`/client/change-orders/${c.id}`} className="hover:underline">{c.title}</Link><span className="num font-medium">+{pkr(c.costImpact, { compact: false })}</span></li>)}</ul> : <p className="text-slate">No changes yet.</p>}</Section>
        <Section title="Selections against allowances">{sels.length ? <ul className="space-y-2 text-[15px]">{sels.map((x) => { const i = selectionImpact(x); return <li key={x.id} className="flex justify-between gap-3"><span>{x.name}</span><span className={clsx('num font-medium', i > 0 ? 'text-brass-dark' : 'text-ok')}>{i >= 0 ? '+' : '−'}{pkr(Math.abs(i), { compact: false })}</span></li> })}</ul> : <p className="text-slate">No selections made yet.</p>}</Section>
      </div>
    </div>
  )
}

export function ClientDocuments() {
  const s = useBuild()
  const p = useP()
  return <div className="animate-rise"><Title title="Documents" text="Your contract, drawings, permits and reports." /><DocList docs={s.documents.filter((x) => x.projectId === p.id && x.clientVisible)} /></div>
}

export function ClientMessages() {
  const s = useBuild()
  const p = useP()
  const [t, setT] = useState('')
  const end = useRef(null)
  const msgs = s.messages.filter((m) => m.projectId === p.id)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs.length])
  const send = (text) => {
    const q = text.trim(); if (!q) return
    const a = clientAnswer(s, p.id, q)
    s.sendMessage(p.id, q, { from: 'ai', who: 'Project assistant', text: a.text, handover: !!a.handover })
    setT('')
  }
  const pm = userById(s, p.pmId)
  return (
    <div className="animate-rise max-w-3xl">
      <Title title="Messages" text={`Talk to ${pm.name} and the team. The project assistant answers schedule and status questions straight away.`} />
      <div className="card flex flex-col h-[min(70vh,640px)]">
        <ul className="flex-1 overflow-y-auto p-4 space-y-3">
          {msgs.map((m) => (
            <li key={m.id} className={clsx('flex', m.from === 'client' ? 'justify-end' : 'justify-start')}>
              <div className={clsx('max-w-[85%] rounded-2xl px-3.5 py-2.5', m.from === 'client' ? 'bg-bld text-white' : m.from === 'ai' ? 'bg-brass/12 border border-brass/30' : 'bg-mist')}>
                <p className="text-xs font-semibold opacity-80 flex items-center gap-1">{m.from === 'ai' && <Sparkles className="h-3 w-3" />}{m.who}{m.from === 'ai' && ' (AI)'}</p>
                <p className="text-[15px] leading-snug">{m.text}</p>
                {m.handover && <p className="mt-1 text-xs text-brass-dark font-medium">Passed to {pm.name}</p>}
                <p className="text-[11px] opacity-70 mt-0.5">{fmtDateTime(m.at)}</p>
              </div>
            </li>
          ))}
          {!msgs.length && <li className="text-center text-slate py-8">Ask anything about your project.</li>}
          <li ref={end} />
        </ul>
        <div className="border-t border-line p-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2">{CLIENT_QUESTIONS.map((q) => <button key={q} className="chip h-8 text-xs shrink-0 hover:bg-line" onClick={() => send(q)}>{q}</button>)}</div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(t) }}><label htmlFor="cm" className="sr-only">Message</label><input id="cm" className="field" value={t} onChange={(e) => setT(e.target.value)} placeholder="Type a message" /><button className="btn bg-bld text-white hover:bg-bld-dark" aria-label="Send"><Send className="h-4 w-4" /></button></form>
          <p className="mt-1.5 text-xs text-slate">Answers marked AI come from your project's schedule and records. Ask for a person any time.</p>
        </div>
      </div>
    </div>
  )
}

export function ClientWalkthrough() {
  const p = useP()
  const nav = useNavigate()
  return (
    <div className="space-y-6 animate-rise">
      <Title title="3D walkthrough" text="Walk through your planned home, then compare the design with real progress." />
      <Walkthrough rooms={p.tour} title={p.name} actions={<button className="btn btn-sm btn-tour" onClick={() => nav('/client/messages')}>Ask the team</button>} />
      {p.compare.length > 0 && <Section title="Design and real progress"><div className="grid md:grid-cols-2 gap-4">{p.compare.map((c) => <div key={c.id}><BeforeAfter before={c.before} after={c.after} beforeLabel={c.beforeLabel} afterLabel={c.afterLabel} alt={c.label} /><p className="mt-1.5 text-sm font-medium">{c.label}</p></div>)}</div></Section>}
    </div>
  )
}

export function ClientEstimate() {
  const { id } = useParams()
  const s = useBuild()
  const p = useP()
  const [confirm, setConfirm] = useState(null)
  const e = s.estimates.find((x) => x.id === id)
  if (!e || e.projectId !== p?.id || e.status === 'Draft') return <Empty title="Not found" action={<Link to="/client" className="btn btn-outline">Home</Link>} />
  const t = estimateTotals(e)
  const sections = [...new Set(t.lines.map((l) => l.section))]
  return (
    <div className="space-y-6 animate-rise max-w-3xl">
      <Title title={e.title} text={`Estimate ${e.id}, version ${e.version}. Prepared by ${e.by}, ${d(e.sentAt || e.createdAt, { day: 'numeric', month: 'long' })}.`}><Badge tone={{ Sent: 'amber', Approved: 'green', Declined: 'red' }[e.status]}>{e.status === 'Sent' ? 'Waiting for you' : e.status}</Badge></Title>
      <Section>
        {sections.map((sec) => <div key={sec} className="mb-4"><p className="text-sm font-semibold text-slate uppercase tracking-wide">{sec}</p><ul className="mt-1 divide-y divide-line">{t.lines.filter((l) => l.section === sec).map((l) => <li key={l.id} className="flex justify-between gap-3 py-2 text-[15px]"><span>{l.desc}<span className="block text-sm text-slate">{l.qty.toLocaleString()} {l.unit}</span></span><span className="num shrink-0">{pkr(Math.round(l.total * (1 + e.markupPct / 100)), { compact: false })}</span></li>)}</ul></div>)}
        <div className="flex justify-between border-t-2 border-ink/30 pt-3 text-lg font-semibold"><span>Total</span><span className="num">{pkr(t.total, { compact: false })}</span></div>
        {e.notes && <p className="mt-3 text-sm text-slate">{e.notes}</p>}
      </Section>
      {e.status === 'Sent' ? <div className="flex flex-col sm:flex-row gap-2"><button className="btn bg-ok text-white hover:bg-ok/90 sm:flex-1" onClick={() => setConfirm('Approved')}>Approve estimate</button><button className="btn btn-outline sm:flex-1" onClick={() => setConfirm('Declined')}>Decline</button><Link to="/client/messages" className="btn btn-ghost sm:flex-1">Ask a question</Link></div>
        : <p className="rounded-xl bg-mist/70 px-4 py-3">{e.status} by {e.approvedBy} on {fmtDateTime(e.approvedAt)}.</p>}
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirm === 'Approved' ? 'Approve this estimate?' : 'Decline this estimate?'}>
        <p className="text-[15px]">{confirm === 'Approved' ? `You are approving ${pkr(t.total, { compact: false })} for ${e.title.toLowerCase()}. Your approval is recorded with your name and the time.` : 'The team will contact you to discuss changes.'}</p>
        <div className="mt-5 flex gap-2"><button className="btn btn-outline flex-1" onClick={() => setConfirm(null)}>Back</button><button className={clsx('btn flex-1 text-white', confirm === 'Approved' ? 'bg-ok' : 'bg-bad')} onClick={() => { s.decideEstimate(e.id, confirm); setConfirm(null) }}>{confirm === 'Approved' ? 'Yes, approve' : 'Decline'}</button></div>
      </Modal>
    </div>
  )
}
