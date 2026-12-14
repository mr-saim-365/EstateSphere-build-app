// Derived numbers for EstateSphere Build. Everything is computed from the store so every screen agrees.
const DAY = 864e5
export const today = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d }
export const toDate = (k) => new Date(`${k}T12:00:00`)
export const key = (d) => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x.toISOString().slice(0, 10) }
export const addDays = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return key(d) }
export const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY)
export const todayKey = () => key(today())

export const projectById = (s, id) => s.projects.find((p) => p.id === id)
export const clientById = (s, id) => s.clients.find((c) => c.id === id)
export const userById = (s, id) => s.users.find((u) => u.id === id)
export const subById = (s, id) => s.subcontractors.find((x) => x.id === id)
export const projectsFor = (s) => {
  const se = s.session
  if (!se) return []
  if (se.role === 'client') return s.projects.filter((p) => p.clientId === se.id)
  if (se.role === 'site') return s.projects.filter((p) => userById(s, se.id)?.projects?.includes(p.id) || p.supervisorId === se.id)
  return s.projects
}

/** Forecast every task from progress, actual dates and dependencies (BLD-03). */
export function schedule(s, projectId) {
  const list = s.tasks.filter((t) => t.projectId === projectId).sort((a, b) => a.plannedStart.localeCompare(b.plannedStart) || a.plannedEnd.localeCompare(b.plannedEnd))
  const byId = {}
  const t0 = todayKey()
  const order = []
  const seen = new Set()
  const visit = (t) => { if (seen.has(t.id)) return; seen.add(t.id); t.deps.forEach((d) => { const x = list.find((y) => y.id === d); x && visit(x) }); order.push(t) }
  list.forEach(visit)
  order.forEach((t) => {
    const dur = Math.max(0, diffDays(t.plannedStart, t.plannedEnd))
    let fStart, fEnd
    if (t.actualEnd) { fStart = t.actualStart || t.plannedStart; fEnd = t.actualEnd }
    else if (t.actualStart) { fStart = t.actualStart; const rem = Math.ceil(dur * (1 - t.progress / 100)); fEnd = addDays(t0, rem); if (fEnd < fStart) fEnd = fStart }
    else {
      // A late predecessor pushes this task by the same number of days (its delay carries forward).
      const push = Math.max(0, ...t.deps.map((d) => byId[d]?.delay || 0))
      fStart = addDays(t.plannedStart, push)
      if (fStart < t0) fStart = t0
      fEnd = addDays(fStart, dur)
    }
    const delay = Math.max(0, diffDays(t.plannedEnd, fEnd))
    const done = t.progress >= 100
    const expected = done ? 100 : t0 <= t.plannedStart ? 0 : t0 >= t.plannedEnd ? 100 : Math.round(100 * diffDays(t.plannedStart, t0) / Math.max(1, dur))
    const state = done ? 'Done' : delay > 0 ? 'Delayed' : t.progress > 0 ? 'In progress' : 'Not started'
    byId[t.id] = { ...t, dur, fStart, fEnd, delay, state, expected }
  })
  const tasks = list.map((t) => byId[t.id])
  const p = projectById(s, projectId)
  const forecastEnd = tasks.reduce((m, t) => (t.fEnd > m ? t.fEnd : m), p?.end || t0)
  const slip = p ? Math.max(0, diffDays(p.end, forecastEnd)) : 0
  const totalDur = tasks.reduce((a, t) => a + Math.max(1, t.dur), 0)
  const progress = totalDur ? Math.round(tasks.reduce((a, t) => a + Math.max(1, t.dur) * t.progress, 0) / totalDur) : 0
  const phases = [...new Set(tasks.map((t) => t.phase))].map((name) => {
    const ts = tasks.filter((t) => t.phase === name)
    const d = ts.reduce((a, t) => a + Math.max(1, t.dur), 0)
    return { name, tasks: ts, start: ts.reduce((m, t) => (t.plannedStart < m ? t.plannedStart : m), ts[0].plannedStart), end: ts.reduce((m, t) => (t.plannedEnd > m ? t.plannedEnd : m), ts[0].plannedEnd), fEnd: ts.reduce((m, t) => (t.fEnd > m ? t.fEnd : m), ts[0].fEnd), progress: Math.round(ts.reduce((a, t) => a + Math.max(1, t.dur) * t.progress, 0) / d), delay: Math.max(...ts.map((t) => t.delay)) }
  })
  const upcoming = tasks.filter((t) => t.progress < 100).sort((a, b) => a.fEnd.localeCompare(b.fEnd))
  const nextMilestone = tasks.filter((t) => t.milestone && t.progress < 100).sort((a, b) => a.fEnd.localeCompare(b.fEnd))[0]
  return { tasks, phases, forecastEnd, slip, progress, upcoming, nextMilestone, delayed: tasks.filter((t) => t.state === 'Delayed') }
}

export const approvedCOs = (s, projectId) => s.changeOrders.filter((c) => c.projectId === projectId && c.status === 'Approved')
export const contractValue = (s, p) => p.contractOriginal + approvedCOs(s, p.id).reduce((a, c) => a + c.costImpact, 0)

/** Budget versus actual by category (BLD-04). */
export function budget(s, projectId) {
  const warn = s.settings.budgetWarnPct
  const lines = s.budgetLines.filter((l) => l.projectId === projectId).map((l) => {
    const costs = s.costs.filter((c) => c.projectId === projectId && c.category === l.category)
    const actual = costs.filter((c) => c.type === 'Actual').reduce((a, c) => a + c.amount, 0)
    const committed = costs.filter((c) => c.type === 'Committed').reduce((a, c) => a + c.amount, 0)
    const forecast = Math.max(l.budget, actual + committed)
    const variance = forecast - l.budget
    const pct = l.budget ? (variance / l.budget) * 100 : 0
    const spentPct = l.budget ? ((actual + committed) / l.budget) * 100 : 0
    return { ...l, actual, committed, forecast, variance, pct, spentPct, flag: pct >= warn ? 'over' : pct > 0 || spentPct > 95 ? 'watch' : 'ok' }
  })
  const sum = (k) => lines.reduce((a, l) => a + l[k], 0)
  const tot = { budget: sum('budget'), actual: sum('actual'), committed: sum('committed'), forecast: sum('forecast') }
  tot.variance = tot.forecast - tot.budget
  tot.pct = tot.budget ? (tot.variance / tot.budget) * 100 : 0
  return { lines, ...tot }
}

export function billingFor(s, projectId) {
  const rows = s.billing.filter((b) => b.projectId === projectId).map((b) => ({ ...b, status: b.status === 'Invoiced' && b.due < todayKey() ? 'Overdue' : b.status }))
  const sum = (f) => rows.filter(f).reduce((a, b) => a + b.amount, 0)
  return { rows, paid: sum((b) => b.status === 'Paid'), invoiced: sum((b) => b.status === 'Invoiced' || b.status === 'Overdue'), overdue: sum((b) => b.status === 'Overdue'), upcoming: sum((b) => b.status === 'Upcoming') }
}

/** Health: Delayed when forecast handover slips a week or more; At risk for any slip or a budget line over the warning level. */
export function health(s, p) {
  if (p.status === 'Planning') return { label: 'Planning', reasons: ['Estimate with the client'] }
  if (p.status === 'Completed') return { label: 'Completed', reasons: [] }
  const sc = schedule(s, p.id)
  const b = budget(s, p.id)
  const over = b.lines.filter((l) => l.flag === 'over')
  const reasons = []
  if (sc.slip > 0) reasons.push(`Handover forecast ${sc.slip} day${sc.slip === 1 ? '' : 's'} late`)
  sc.delayed.filter((t) => !t.milestone).slice(0, 2).forEach((t) => reasons.push(`${t.name} ${t.delay} day${t.delay === 1 ? '' : 's'} behind`))
  over.forEach((l) => reasons.push(`${l.category} ${Math.round(l.pct)}% over budget`))
  const label = sc.slip >= 7 ? 'Delayed' : sc.slip > 0 || over.length || b.pct > 3 ? 'At risk' : 'On track'
  return { label, reasons, sc, b }
}

/** Everything waiting for the client on one project. */
export function waitingForClient(s, projectId) {
  const items = []
  s.approvals.filter((a) => a.projectId === projectId && a.status === 'Pending').forEach((a) => items.push({ kind: 'Approval', id: a.id, title: a.title, at: a.requestedAt, to: `/client/approvals/${a.id}` }))
  s.changeOrders.filter((c) => c.projectId === projectId && c.status === 'Sent').forEach((c) => items.push({ kind: 'Change order', id: c.id, title: c.title, at: c.sentAt, to: `/client/change-orders/${c.id}` }))
  s.selections.filter((x) => x.projectId === projectId && x.status === 'Pending').forEach((x) => items.push({ kind: 'Selection', id: x.id, title: x.name, due: x.deadline, to: `/client/selections#${x.id}` }))
  s.estimates.filter((e) => e.projectId === projectId && e.status === 'Sent').forEach((e) => items.push({ kind: 'Estimate', id: e.id, title: e.title, at: e.sentAt, to: `/client/estimate/${e.id}` }))
  billingFor(s, projectId).rows.filter((b) => b.status === 'Invoiced' || b.status === 'Overdue').forEach((b) => items.push({ kind: b.status === 'Overdue' ? 'Overdue invoice' : 'Invoice', id: b.id, title: `${b.name} (${b.invoiceNo})`, due: b.due, to: '/client/budget' }))
  return items
}

/** Builder side: what needs a decision across the company. */
export function pendingApprovals(s, ids) {
  const inP = (x) => !ids || ids.includes(x.projectId)
  return {
    logs: s.dailyLogs.filter((l) => inP(l) && l.status === 'Submitted'),
    cosDraft: s.changeOrders.filter((c) => inP(c) && c.status === 'Draft'),
    cosClient: s.changeOrders.filter((c) => inP(c) && c.status === 'Sent'),
    approvals: s.approvals.filter((a) => inP(a) && a.status === 'Pending'),
    selections: s.selections.filter((x) => inP(x) && x.status === 'Chosen'),
  }
}

export const estimateTotals = (e) => {
  const lines = e.lines.map((l) => ({ ...l, material: l.qty * l.mat, labour: l.qty * l.lab, total: l.qty * (l.mat + l.lab) }))
  const cost = lines.reduce((a, l) => a + l.total, 0)
  const markup = Math.round(cost * (e.markupPct || 0) / 100)
  const tax = Math.round((cost + markup) * (e.taxPct || 0) / 100)
  return { lines, cost, markup, tax, total: cost + markup + tax, material: lines.reduce((a, l) => a + l.material, 0), labour: lines.reduce((a, l) => a + l.labour, 0) }
}

export const selectionImpact = (x) => { const o = x.options.find((y) => y.id === x.chosenId); return o ? o.price - x.allowance : 0 }
export const docExpiring = (d, days = 30) => d.expiry && diffDays(todayKey(), d.expiry) <= days
