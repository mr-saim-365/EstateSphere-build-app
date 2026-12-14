// Rule-based AI agents for the EstateSphere Build demo (AI-B1 to AI-B6).
// They only read data in the store, say so when they do not know, and every draft needs a person to approve it.
import { pkr, fmtDate } from './format'
import { schedule, budget, waitingForClient, projectById, clientById, billingFor, contractValue, diffDays, todayKey, docExpiring, subById } from './calc'

const d = (k) => fmtDate(k, { weekday: 'short', day: 'numeric', month: 'short' })
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`
const lc = (x) => x.charAt(0).toLowerCase() + x.slice(1)
const sentence = (x) => x.trim().replace(/\s+/g, ' ').replace(/^./, (c) => c.toUpperCase()).replace(/([^.!?])$/, '$1.')

// ---------------- AI-B1 Progress update writer
export function progressUpdate(s, projectId) {
  const p = projectById(s, projectId); const c = clientById(s, p.clientId); const sc = schedule(s, projectId)
  const t0 = todayKey()
  const logs = s.dailyLogs.filter((l) => l.projectId === projectId && diffDays(l.date, t0) <= 7).sort((a, b) => a.date.localeCompare(b.date))
  const done = sc.tasks.filter((t) => t.actualEnd && diffDays(t.actualEnd, t0) <= 10 && !t.milestone)
  const active = sc.tasks.filter((t) => t.progress > 0 && t.progress < 100)
  const next = sc.tasks.filter((t) => t.progress === 0 && !t.milestone && diffDays(t0, t.fStart) <= 14)
  const waiting = waitingForClient(s, projectId).filter((w) => w.kind !== 'Invoice')
  const paras = []
  const did = [...done.map((t) => `${lc(t.name)} is complete`), ...active.map((t) => `${lc(t.name)} is ${t.progress}% done`)]
  paras.push(did.length ? `This week on site: ${did.slice(0, 4).join(', ')}.` : 'This week the team continued with the planned work on site.')
  const work = logs.filter((l) => l.workDone).slice(-2).map((l) => sentence(l.workDone.split('. ')[0]))
  if (work.length) paras.push(work.join(' '))
  const issues = logs.map((l) => l.issues).filter(Boolean).slice(-1)
  if (sc.slip > 0) paras.push(`One thing to flag: the current forecast puts handover ${plural(sc.slip, 'day')} later than planned (${d(sc.forecastEnd)}). ${sc.delayed[0] ? `The cause is ${lc(sc.delayed[0].name)}.` : ''} We are working to recover this time.`)
  else if (issues.length) paras.push(`A small site matter: ${lc(sentence(issues[0]))} It does not affect your handover date.`)
  paras.push(next.length ? `Next: ${next.slice(0, 3).map((t) => `${lc(t.name)} from ${d(t.fStart)}`).join(', ')}.` : sc.nextMilestone ? `Next milestone: ${lc(sc.nextMilestone.name)} on ${d(sc.nextMilestone.fEnd)}.` : 'Next: final checks before handover.')
  paras.push(waiting.length ? `From you: ${waiting.slice(0, 3).map((w) => (w.kind === 'Selection' ? `choose ${lc(w.title)}${w.due ? ` by ${d(w.due)}` : ''}` : `review ${lc(w.kind)} “${w.title}”`)).join('; ')}.` : 'Nothing is waiting for you this week.')
  const photos = s.photos.filter((ph) => ph.projectId === projectId && diffDays(ph.date, t0) <= 10).slice(0, 3).map((ph) => ph.src)
  return { title: active[0] ? `Progress on ${lc(active[0].phase)}` : 'Weekly progress', body: `Dear ${c.short},\n\n${paras.join('\n\n')}`, photos, sources: `${plural(logs.length, 'daily log')}, ${plural(done.length + active.length, 'task')} and ${plural(waiting.length, 'pending item')}` }
}

// ---------------- AI-B2 Change order assistant
const CO_LIB = [
  { k: ['window'], title: 'Additional window', cat: 'Finishes', cost: 145000, days: 2, scope: 'new opening, RCC lintel, aluminium frame with double glazing and making good around the opening' },
  { k: ['skylight'], title: 'Skylight', cat: 'Finishes', cost: 385000, days: 4, scope: 'curb, waterproofing, double glazed fixed unit and blinds' },
  { k: ['door'], title: 'Additional door', cat: 'Finishes', cost: 95000, days: 2, scope: 'opening, frame, solid core door, ironmongery and polish' },
  { k: ['socket', 'plug', 'point'], title: 'Extra electrical points', cat: 'Electrical', cost: 6500, per: 'point', days: 0, scope: 'conduit, box, wiring and switch plate per point' },
  { k: ['light', 'led', 'lighting'], title: 'Additional lighting', cat: 'Electrical', cost: 62000, days: 1, scope: 'fittings, wiring, driver and dimmer' },
  { k: ['phase', 'meter', 'supply'], title: 'Electrical supply upgrade', cat: 'Electrical', cost: 220000, days: 1, scope: 'new meter panel, incoming cable and changeover' },
  { k: ['solar', 'inverter'], title: 'Solar provision', cat: 'Electrical', cost: 180000, days: 2, scope: 'roof conduits, isolator, inverter wall and earthing' },
  { k: ['ac', 'air condition', 'cooling', 'duct'], title: 'Air conditioning provision', cat: 'Electrical', cost: 150000, per: 'unit', days: 2, scope: 'copper piping, drain, power point and wall sleeve per unit' },
  { k: ['sink', 'tap', 'drain', 'plumb', 'water'], title: 'Plumbing change', cat: 'Plumbing', cost: 95000, days: 3, scope: 'new water lines, drain and connections' },
  { k: ['bathroom', 'washroom', 'toilet'], title: 'Bathroom change', cat: 'Plumbing', cost: 380000, days: 6, scope: 'services, waterproofing, tiling and fittings' },
  { k: ['tile', 'marble', 'floor'], title: 'Flooring upgrade', cat: 'Finishes', cost: 0, perSqft: 450, days: 2, scope: 'supply and fix of the upgraded floor finish' },
  { k: ['cabinet', 'wardrobe', 'shelf', 'shelves'], title: 'Joinery change', cat: 'Subcontractors', cost: 120000, days: 4, scope: 'carcass, doors, hardware and installation' },
  { k: ['wall', 'partition'], title: 'Wall or partition change', cat: 'Materials', cost: 160000, days: 3, scope: 'blockwork or partition, plaster and paint' },
  { k: ['waterproof', 'seepage', 'damp'], title: 'Waterproofing upgrade', cat: 'Subcontractors', cost: 240000, days: 3, scope: 'surface preparation and membrane system' },
  { k: ['ceiling'], title: 'False ceiling', cat: 'Finishes', cost: 0, perSqft: 280, days: 3, scope: 'gypsum board ceiling with cove and paint' },
  { k: ['paint', 'colour', 'color'], title: 'Paint change', cat: 'Finishes', cost: 60000, days: 2, scope: 'extra coats and colour change' },
]
export function changeOrderAssist(s, projectId, text) {
  const t = ` ${text.toLowerCase()} `
  const hits = CO_LIB.filter((r) => r.k.some((k) => t.includes(k)))
  if (!hits.length) return { found: false, message: 'I could not match this to our past change orders. Please enter the cost and time yourself, or add more detail (for example: "add two sockets in the study").' }
  const r = hits[0]
  const n = +(t.match(/(\d+)\s*(x\s*)?(points?|sockets?|units?|nos|no\.|windows?|doors?)/)?.[1] || t.match(/\b(one|two|three|four|five|six)\b/)?.[1]?.replace(/one/, 1).replace(/two/, 2).replace(/three/, 3).replace(/four/, 4).replace(/five/, 5).replace(/six/, 6) || 1)
  const sqft = +(t.match(/(\d[\d,]*)\s*(sq\s*ft|sqft|square feet)/)?.[1]?.replace(/,/g, '') || 0)
  let cost = r.perSqft ? r.perSqft * (sqft || 200) : r.cost * (r.per || /window|door/.test(r.k[0]) ? n : 1)
  const past = s.changeOrders.filter((c) => c.category === r.cat && c.status === 'Approved')
  cost = Math.round(cost / 1000) * 1000
  const days = Math.max(r.days, r.per ? Math.ceil(n / 4) : r.days)
  const p = projectById(s, projectId)
  const sc = schedule(s, projectId)
  const affected = sc.tasks.find((x) => x.progress < 100 && (r.cat === 'Electrical' ? /electr/i.test(x.name) : r.cat === 'Plumbing' ? /plumb|services|fixture|gas/i.test(x.name) : /window|finish|floor|joinery|cabinet|paint/i.test(x.name))) || sc.upcoming[0]
  const title = sentence(text.split(/[.,]/)[0]).replace(/\.$/, '')
  const description = `${title}. Scope: ${r.scope}${r.per ? ` (${n} ${r.per}${n === 1 ? '' : 's'})` : ''}${sqft ? ` for about ${sqft.toLocaleString()} sq ft` : ''}. Rates from our ${p.city} price book${past.length ? ` and ${plural(past.length, 'approved change order')} in ${r.cat}` : ''}.`
  const clientSummary = `You asked for: ${lc(title)}. This adds ${pkr(cost, { compact: false })} to your contract${days ? ` and ${plural(days, 'day')} to ${affected ? lc(affected.name) : 'the schedule'}` : ' and does not change the schedule'}. ${days && sc.slip === 0 ? 'Your handover month does not change.' : ''}`.trim()
  return { found: true, title, description, category: r.cat, cost, days, taskId: affected?.id || null, clientSummary, basis: `${r.title}${r.per ? `, ${n} × ${pkr(r.cost, { compact: false })}` : r.perSqft ? `, ${pkr(r.perSqft, { compact: false })} per sq ft` : ''}` }
}

// ---------------- AI-B3 Site report summariser
const WEATHER = ['sunny', 'clear', 'cloudy', 'partly cloudy', 'rain', 'rainy', 'drizzle', 'fog', 'foggy', 'hot', 'humid', 'windy', 'dust storm', 'cold']
export function summariseSiteNotes(raw) {
  const text = raw.replace(/\s+/g, ' ').trim()
  const lower = text.toLowerCase()
  const parts = text.split(/(?<=[.!?;\n])\s+|\.\s+|;\s*|\n/).map((x) => x.trim()).filter(Boolean)
  const weather = WEATHER.filter((w) => lower.includes(w)).sort((a, b) => b.length - a.length)[0]
  const temp = +(lower.match(/(\d{1,2})\s*(°|deg|degrees|c\b)/)?.[1] || 0) || null
  const crew = +(lower.match(/(\d{1,3})\s*(workers|labour|labor|men|people|crew|mazdoor|staff)/)?.[1] || lower.match(/crew\s*(of)?\s*(\d{1,3})/)?.[2] || 0) || null
  const pick = (re) => parts.filter((p) => re.test(p.toLowerCase()))
  const materials = pick(/deliver|received|arrived|bags|tons|rolls|truck|order/)
  const issues = pick(/issue|problem|delay|late|short|wrong|broken|crack|leak|rain stopped|stopped|waiting|not arrived|swap|absent|power cut|load ?shedding/)
  const safety = pick(/helmet|harness|safety|injur|accident|scaffold|ppe|boots|first aid|near miss/)
  const used = new Set([...materials, ...issues, ...safety])
  const isMeta = (p) => !p.toLowerCase().replace(new RegExp(WEATHER.join('|'), 'g'), '').replace(/\d+\s*(°c?|deg(rees)?|c\b)?/g, '').replace(/workers|labour|labor|men|people|crew|mazdoor|staff|temp(erature)?|weather/g, '').replace(/[^a-z]/g, '')
  const work = parts.filter((p) => !used.has(p) && !isMeta(p))
  const clean = (arr) => arr.map((x) => sentence(x.replace(/\b(\d+)\s*deg\b/gi, '$1°C').replace(/\btmrw\b/gi, 'tomorrow').replace(/\belec\b/gi, 'electrical').replace(/\bGF\b/g, 'ground floor').replace(/\bFF\b/g, 'first floor').replace(/\b1st\b/gi, 'first').replace(/\bhr\b/gi, 'hours').replace(/\+/g, 'and'))).join(' ')
  const flags = []
  if (issues.length) flags.push({ tone: 'amber', text: `${plural(issues.length, 'issue')} found` })
  if (/delay|late|behind|waiting/.test(lower)) flags.push({ tone: 'red', text: 'Possible delay' })
  if (/injur|accident|near miss|no helmet|without helmet/.test(lower)) flags.push({ tone: 'red', text: 'Safety item to review' })
  return { weather: weather ? sentence(weather).replace(/\.$/, '') : '', temp, crew, workDone: clean(work), materials: clean(materials), issues: clean(issues), safety: clean(safety) || 'No safety notes recorded.', flags }
}

// ---------------- AI-B4 Client Q&A assistant
export const CLIENT_QUESTIONS = ['When will the kitchen be finished?', 'What is still pending from me?', 'When is handover?', 'How much have I paid so far?', 'What is happening this week?']
export function clientAnswer(s, projectId, q) {
  const t = q.toLowerCase().trim()
  const sc = schedule(s, projectId); const p = projectById(s, projectId)
  if (!t) return null
  if (/\b(human|person|call me|talk to|speak to|manager|someone)\b/.test(t)) return { text: 'I have passed your message to the project team. They usually reply within working hours.', handover: true }
  if (/pending|waiting|from me|need.*me|my action|to do/.test(t)) {
    const w = waitingForClient(s, projectId)
    return { text: w.length ? `${plural(w.length, 'item')} waiting for you: ${w.map((x) => `${lc(x.kind)} “${x.title}”${x.due ? ` (by ${d(x.due)})` : ''}`).join('; ')}. You can open them from your home page.` : 'Nothing is waiting for you right now. Thank you!' }
  }
  if (/handover|finish(ed)? the (house|project|home)|move in|complete date|completion/.test(t)) return { text: `Handover is planned for ${d(p.end)}.${sc.slip ? ` The current forecast is ${d(sc.forecastEnd)}, ${plural(sc.slip, 'day')} later, mainly because of ${lc(sc.delayed[0]?.name || 'site delays')}. The team is working to recover time.` : ' The project is on track for that date.'}` }
  if (/paid|payment|invoice|owe|balance|cost|budget|contract/.test(t)) {
    const b = billingFor(s, projectId); const cv = contractValue(s, p)
    return { text: `Your contract value is ${pkr(cv, { compact: false })} including approved changes. You have paid ${pkr(b.paid, { compact: false })}.${b.invoiced ? ` ${pkr(b.invoiced, { compact: false })} is invoiced${b.overdue ? `, of which ${pkr(b.overdue, { compact: false })} is overdue` : ''}.` : ''} The rest follows the billing schedule on the Budget page.` }
  }
  if (/this week|now|today|currently|happening|progress|status|update/.test(t)) {
    const act = sc.tasks.filter((x) => x.progress > 0 && x.progress < 100)
    return { text: act.length ? `Right now the team is working on ${act.map((x) => `${lc(x.name)} (${x.progress}%)`).join(' and ')}. Overall the project is ${sc.progress}% complete.` : `Overall the project is ${sc.progress}% complete. ${sc.upcoming[0] ? `Next up: ${lc(sc.upcoming[0].name)} from ${d(sc.upcoming[0].fStart)}.` : ''}` }
  }
  const words = t.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !['when', 'will', 'finished', 'finish', 'done', 'what', 'about', 'start', 'starting', 'complete', 'there'].includes(w))
  const task = sc.tasks.map((x) => ({ x, n: words.filter((w) => x.name.toLowerCase().includes(w.replace(/s$/, ''))).length })).filter((m) => m.n).sort((a, b) => b.n - a.n)[0]?.x
  if (task) {
    if (task.progress >= 100) return { text: `${task.name} was finished on ${d(task.actualEnd)}.` }
    const start = /start|begin/.test(t)
    return { text: `${task.name} is ${task.progress ? `${task.progress}% done and ` : ''}planned to ${start ? `start on ${d(task.fStart)}` : `finish on ${d(task.fEnd)}`}.${task.delay ? ` That is ${plural(task.delay, 'day')} later than first planned.` : ''}` }
  }
  const sel = s.selections.find((x) => x.projectId === projectId && words.some((w) => x.name.toLowerCase().includes(w)))
  if (sel) return { text: `${sel.name}: ${sel.status === 'Pending' ? `please choose by ${d(sel.deadline)}. Allowance ${pkr(sel.allowance, { compact: false })}.` : `you chose ${sel.options.find((o) => o.id === sel.chosenId)?.name}. Status: ${lc(sel.status)}.`}` }
  return { text: 'I am not sure about that one, so I have passed your question to the project manager. They will reply here.', handover: true }
}

// ---------------- AI-B5 Budget and schedule risk watcher
export function risks(s, projectIds) {
  const out = []
  const t0 = todayKey()
  s.projects.filter((p) => p.status === 'Active' && (!projectIds || projectIds.includes(p.id))).forEach((p) => {
    const b = budget(s, p.id); const sc = schedule(s, p.id)
    b.lines.filter((l) => l.flag === 'over').forEach((l) => out.push({ projectId: p.id, kind: 'Budget', severity: 'high', text: `${l.category} is trending ${Math.round(l.pct)}% over budget (${pkr(l.forecast)} forecast against ${pkr(l.budget)}).`, action: `Review committed orders in ${l.category} and agree the remaining scope with ${l.category === 'Electrical' ? 'Volt Electric Works' : 'the supplier'} before more is ordered.`, link: `/projects/${p.id}/budget` }))
    b.lines.filter((l) => l.flag === 'watch' && l.pct > 0).forEach((l) => out.push({ projectId: p.id, kind: 'Budget', severity: 'medium', text: `${l.category} is ${Math.round(l.pct)}% over budget.`, action: 'Watch the next purchase orders in this category.', link: `/projects/${p.id}/budget` }))
    sc.delayed.filter((t) => !t.milestone).forEach((t) => out.push({ projectId: p.id, kind: 'Schedule', severity: t.delay >= 7 ? 'high' : 'medium', text: `${t.name} is ${plural(t.delay, 'day')} behind (forecast ${d(t.fEnd)}, planned ${d(t.plannedEnd)}).`, action: t.progress ? 'Add crew or extend working hours this week to recover the time.' : 'Chase the supplier and re-sequence the work that does not depend on it.', link: `/projects/${p.id}/schedule` }))
    if (sc.slip >= 7) out.push({ projectId: p.id, kind: 'Schedule', severity: 'high', text: `Handover is forecast ${plural(sc.slip, 'day')} late (${d(sc.forecastEnd)}).`, action: 'Tell the client early and agree a recovery plan.', link: `/projects/${p.id}/schedule` })
    s.selections.filter((x) => x.projectId === p.id && x.status === 'Pending' && diffDays(t0, x.deadline) <= 7).forEach((x) => out.push({ projectId: p.id, kind: 'Selection', severity: 'medium', text: `${x.name} must be chosen by ${d(x.deadline)} (${diffDays(t0, x.deadline)} days left).`, action: 'Remind the client today. Late choices delay ordering.', link: `/projects/${p.id}/selections` }))
    s.documents.filter((x) => x.projectId === p.id && docExpiring(x, 30)).forEach((x) => out.push({ projectId: p.id, kind: 'Permit', severity: diffDays(t0, x.expiry) <= 14 ? 'high' : 'medium', text: `${x.name.replace(/\.pdf$/, '')} expires on ${d(x.expiry)}.`, action: 'Start the renewal now.', link: `/projects/${p.id}/documents` }))
    billingFor(s, p.id).rows.filter((x) => x.status === 'Overdue').forEach((x) => out.push({ projectId: p.id, kind: 'Payment', severity: 'medium', text: `Invoice ${x.invoiceNo} (${pkr(x.amount)}) is overdue since ${d(x.due)}.`, action: 'Send a polite payment reminder to the client.', link: `/projects/${p.id}/budget` }))
  })
  s.subcontractors.forEach((sub) => sub.compliance.filter((c) => diffDays(t0, c.expiry) <= 15).forEach((c) => {
    const pkg = s.packages.find((x) => x.subId === sub.id && (!projectIds || projectIds.includes(x.projectId)))
    if (pkg) out.push({ projectId: pkg.projectId, kind: 'Compliance', severity: diffDays(t0, c.expiry) < 0 ? 'high' : 'medium', text: `${subById(s, sub.id).name}: ${lc(c.name)} ${diffDays(t0, c.expiry) < 0 ? 'expired' : 'expires'} on ${d(c.expiry)}.`, action: 'Ask for the renewed certificate before the next payment.', link: '/subcontractors' })
  }))
  const rank = { high: 0, medium: 1 }
  return out.sort((a, b) => rank[a.severity] - rank[b.severity])
}

// ---------------- AI-B6 Estimate assistant
const EST_LIB = [
  { k: ['kitchen'], section: 'Joinery', lines: [['Base and wall cabinets, lacquer finish', 'r ft', 32000, 6000, 16], ['Quartz countertop 20 mm', 'sq ft', 6500, 900, 38], ['Backsplash tile supply and fix', 'sq ft', 1100, 350, 55, null, 'Tiling'], ['Plumbing re-route for sink', 'lot', 28000, 22000, 1, null, 'Services'], ['Electrical points for appliances', 'point', 2500, 1800, 8, null, 'Services']] },
  { k: ['bath', 'washroom', 'toilet'], section: 'Bathrooms', lines: [['Concealed pipes and drains', 'lot', 45000, 25000, 1], ['Wall and floor porcelain tiles', 'sq ft', 650, 180, 180], ['WC, basin, mixers and shower', 'set', 165000, 15000, 1], ['Waterproofing membrane', 'sq ft', 120, 60, 60]] },
  { k: ['paint'], section: 'Finishes', lines: [['Wall putty, primer and two coats emulsion', 'sq ft', 38, 22, null]] },
  { k: ['floor', 'tile', 'marble'], section: 'Flooring', lines: [['Porcelain tiles 60x120, matt', 'sq ft', 420, 85, null], ['Skirting', 'r ft', 180, 60, null, 0.35]] },
  { k: ['wiring', 'electric', 'rewir'], section: 'Services', lines: [['Rewiring with copper cable', 'point', 3800, 1600, null, 0.04], ['New distribution board and earthing', 'lot', 85000, 25000, 1]] },
  { k: ['ceiling'], section: 'Finishes', lines: [['Gypsum false ceiling with cove', 'sq ft', 190, 90, null, 0.5]] },
  { k: ['wardrobe', 'closet'], section: 'Joinery', lines: [['Built-in wardrobe, laminate finish', 'r ft', 14000, 2500, 8]] },
  { k: ['demolish', 'strip', 'remove'], section: 'Strip-out', lines: [['Strip-out and debris removal', 'lot', 15000, 45000, 1]] },
  { k: ['grey structure', 'construct', 'new house', 'build a house', 'marla', 'kanal'], section: 'Structure', lines: [['Grey structure, covered area', 'sq ft', 1850, 550, null], ['Excavation and footings', 'lot', 650000, 280000, 1]] },
]
export function estimateAssist(text) {
  const t = text.toLowerCase()
  const area = +(t.match(/(\d[\d,]*)\s*(sq\s*ft|sqft|square feet)/)?.[1]?.replace(/,/g, '') || 0) || (t.match(/(\d+)\s*marla/) ? +t.match(/(\d+)\s*marla/)[1] * 225 * 1.85 : 0) || (t.match(/(\d+)\s*kanal/) ? +t.match(/(\d+)\s*kanal/)[1] * 4500 * 1.6 : 0) || 0
  const count = (w) => +(t.match(new RegExp(`(\\d+)\\s*${w}`))?.[1] || t.match(new RegExp(`\\b(two|three|four)\\s*${w}`))?.[1]?.replace('two', 2).replace('three', 3).replace('four', 4) || 1)
  const out = []
  let i = 0
  EST_LIB.forEach((r) => {
    if (!r.k.some((k) => t.includes(k))) return
    const mult = r.k[0] === 'bath' ? count('bath') : r.k[0] === 'wardrobe' ? count('wardrobe') : 1
    r.lines.forEach(([desc, unit, mat, lab, qty, k, sec]) => {
      const q = qty == null ? Math.round((area || 1200) * (k || 1)) : qty * (unit === 'lot' || unit === 'set' ? mult : mult)
      out.push({ id: `ai${Date.now().toString(36)}${i++}`, section: sec || r.section, desc, qty: q, unit, mat, lab, ai: true })
    })
  })
  return { lines: out, area, note: out.length ? `Suggested ${plural(out.length, 'line')} from the description${area ? ` using about ${Math.round(area).toLocaleString()} sq ft` : ' (no area given, so I assumed 1,200 sq ft where needed)'}. Check every quantity and rate.` : 'I could not match this description. Try naming the rooms and work, for example "kitchen remodel and two bathrooms, 1,400 sq ft".' }
}
