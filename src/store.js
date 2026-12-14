import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import * as seed from './data/seed'
import { uid, pkr } from './lib/format'
import { projectById, clientById, userById, addDays, todayKey, diffDays, estimateTotals, contractValue } from './lib/calc'

const now = () => new Date().toISOString()
const clone = (x) => JSON.parse(JSON.stringify(x))

function initial() {
  return {
    users: clone(seed.users), clients: clone(seed.clients), projects: clone(seed.projects), tasks: clone(seed.tasks), budgetLines: clone(seed.budgetLines), costs: seed.makeCosts(),
    billing: clone(seed.billing), selections: clone(seed.selections), approvals: clone(seed.approvals), changeOrders: clone(seed.changeOrders), dailyLogs: clone(seed.dailyLogs),
    photos: clone(seed.photos), punch: clone(seed.punch), issues: clone(seed.issues), documents: clone(seed.documents), subcontractors: clone(seed.subcontractors), packages: clone(seed.packages),
    purchaseOrders: clone(seed.purchaseOrders), estimates: clone(seed.estimates), updates: clone(seed.updates), messages: clone(seed.messages), teamTasks: clone(seed.teamTasks),
    activity: seed.makeActivity(), notifications: seedNotifications(), settings: clone(seed.settings), session: null, toasts: [],
  }
}
function seedNotifications() {
  return [
    { id: 'n1', for: 'builder', at: seed.at(0, 18, 20), text: 'Asif Mehmood submitted the daily log for Malik Residence', link: '/daily-logs', read: false },
    { id: 'n2', for: 'builder', at: seed.at(-1, 19, 5), text: 'Dr. Saima Qureshi chose a countertop. Approve the selection.', link: '/projects/p-f11/selections', read: false },
    { id: 'n3', for: 'builder', at: seed.at(-1, 11, 30), text: 'New message from Rehan Siddiqui on Meridian Logistics office fit-out', link: '/projects/p-meridian/messages', read: false },
    { id: 'n4', for: 'client:c-malik', at: seed.at(-3, 17), text: 'Change order CO-2401-02 is waiting for your approval', link: '/client/change-orders/CO-2401-02', read: false },
    { id: 'n5', for: 'client:c-malik', at: seed.at(-5, 17), text: 'New weekly update: plaster finishing and services', link: '/client/photos', read: true },
    { id: 'n6', for: 'client:c-saima', at: seed.at(-1, 16), text: 'Change order CO-2405-02 is waiting for your approval', link: '/client/change-orders/CO-2405-02', read: false },
    { id: 'n7', for: 'client:c-nida', at: seed.at(-2, 18), text: 'Your renovation estimate EST-1042 is ready to review', link: '/client/estimate/EST-1042', read: false },
    { id: 'n8', for: 'site:u-asif', at: seed.at(0, 8), text: 'New task: swap the two wrong-size DB boxes with Volt', link: '/site/tasks', read: false },
  ]
}

const who = (s) => {
  const se = s.session
  if (!se) return 'System'
  if (se.role === 'client') return clientById(s, se.id)?.name
  return userById(s, se.id)?.name
}
const safeStorage = createJSONStorage(() => ({
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* storage full or blocked: keep working in memory */ } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { /* ignore */ } },
}))

export const useBuild = create(persist((set, get) => {
  const log = (text, projectId, by) => ({ at: now(), who: by || who(get()), text, ref: projectId ? { type: 'project', id: projectId } : null })
  const note = (forWho, text, link) => ({ id: uid('n'), for: forWho, at: now(), text, link, read: false })
  const clientKey = (projectId) => `client:${projectById(get(), projectId)?.clientId}`
  const siteKey = (projectId) => `site:${projectById(get(), projectId)?.supervisorId}`
  const push = (patch) => set((s) => ({ ...patch(s) }))

  return {
    ...initial(),
    toast: (text, tone = 'ok') => { const id = uid('t'); set((s) => ({ toasts: [...s.toasts, { id, text, tone }] })); setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200) },
    login: (session) => set({ session }),
    logout: () => set({ session: null }),
    resetDemo: () => { const session = get().session; set({ ...initial(), session }); get().toast('Demo data restored to the starting state.') },
    markRead: (id) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
    markAllRead: (k) => set((s) => ({ notifications: s.notifications.map((n) => (n.for === k ? { ...n, read: true } : n)) })),
    updateSettings: (patch) => { set((s) => ({ settings: { ...s.settings, ...patch } })); get().toast('Settings saved.') },

    // ---------- projects (BLD-02)
    createProject: (v) => {
      const id = uid('p')
      const s = get()
      const code = `BLD-${2407 + s.projects.length - 5}`
      const phases = seed.PHASE_TEMPLATES[v.template]
      const total = Math.max(phases.length, diffDays(v.start, v.end))
      const per = total / phases.length
      const tasks = phases.flatMap((ph, i) => {
        const a = addDays(v.start, Math.round(i * per)); const b = addDays(v.start, Math.round((i + 1) * per))
        const t = { id: `${id}-t${i}`, projectId: id, phase: ph, name: ph, plannedStart: a, plannedEnd: b, progress: 0, actualStart: null, actualEnd: null, deps: i ? [`${id}-t${i - 1}`] : [], milestone: false, clientVisible: true, assignee: null }
        return i === phases.length - 1 ? [t, { ...t, id: `${id}-hand`, name: 'Handover', plannedStart: v.end, plannedEnd: v.end, milestone: true, deps: [t.id] }] : [t]
      })
      let clientId = v.clientId
      const extra = {}
      if (!clientId) { clientId = uid('c'); extra.clients = [...s.clients, { id: clientId, name: v.clientName, short: v.clientName.split(' ')[0], email: v.clientEmail, phone: v.clientPhone, city: v.city, tone: '#3D6F8A' }] }
      const split = { Materials: 0.32, Labour: 0.18, Subcontractors: 0.14, Equipment: 0.04, Electrical: 0.07, Plumbing: 0.06, Finishes: 0.15, 'Permits and fees': 0.01, Contingency: 0.03 }
      const cost = Math.round(v.contract * (1 - (v.marginPct || 15) / 100))
      const p = { id, code, name: v.name, type: v.type || v.template, template: v.template, clientId, city: v.city, address: v.address, contractOriginal: v.contract, start: v.start, end: v.end, pmId: v.pmId, supervisorId: v.supervisorId, status: 'Active',
        cover: '/media/exteriors/house-1.jpg', design: '/media/exteriors/house-1.jpg', current: '/media/exteriors/house-1.jpg', stageLabel: 'Mobilising', tour: seed.projects[2].tour, compare: [] }
      set((st) => ({ ...extra, projects: [...st.projects, p], tasks: [...st.tasks, ...tasks], budgetLines: [...st.budgetLines, ...Object.entries(split).map(([c, k]) => ({ id: `${id}-${c}`, projectId: id, category: c, budget: Math.round(cost * k / 1000) * 1000 }))],
        users: st.users.map((u) => (u.id === v.supervisorId ? { ...u, projects: [...(u.projects || []), id] } : u)),
        activity: [log(`Created project ${code} ${v.name}`, id), ...st.activity], notifications: [note(`site:${v.supervisorId}`, `You were added to ${v.name}`, '/site'), ...st.notifications] }))
      return id
    },
    updateProject: (id, patch) => set((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),

    // ---------- schedule (BLD-03)
    updateTask: (id, patch) => {
      const s = get(); const t = s.tasks.find((x) => x.id === id)
      const next = { ...t, ...patch }
      if (patch.progress != null) {
        if (patch.progress > 0 && !t.actualStart) next.actualStart = todayKey()
        if (patch.progress >= 100 && !t.actualEnd) next.actualEnd = todayKey()
        if (patch.progress < 100) next.actualEnd = null
        if (patch.progress === 0) next.actualStart = null
      }
      set((st) => ({ tasks: st.tasks.map((x) => (x.id === id ? next : x)), activity: patch.progress != null && patch.progress !== t.progress ? [log(`${t.name}: progress ${t.progress}% → ${patch.progress}%`, t.projectId), ...st.activity] : st.activity }))
    },
    addTask: (v) => { const id = uid('t'); set((s) => ({ tasks: [...s.tasks, { id, progress: 0, actualStart: null, actualEnd: null, deps: [], milestone: false, clientVisible: true, assignee: null, ...v }], activity: [log(`Added task ${v.name}`, v.projectId), ...s.activity] })); return id },

    // ---------- costs (BLD-04)
    addCost: (v) => { set((s) => ({ costs: [...s.costs, { id: uid('cost'), date: todayKey(), ...v }], activity: [log(`Logged ${v.type === 'Committed' ? 'a commitment' : 'a cost'} of ${pkr(v.amount, { compact: false })} to ${v.category}: ${v.note}`, v.projectId), ...s.activity] })); get().toast('Cost recorded. Budget updated.') },
    setBudget: (lineId, amount) => set((s) => ({ budgetLines: s.budgetLines.map((l) => (l.id === lineId ? { ...l, budget: amount } : l)) })),
    markInvoice: (billId, status) => {
      const b = get().billing.find((x) => x.id === billId)
      const inv = b.invoiceNo || `INV-${4200 + get().billing.filter((x) => x.invoiceNo).length}`
      set((s) => ({ billing: s.billing.map((x) => (x.id === billId ? { ...x, status, invoiceNo: inv, due: status === 'Invoiced' ? addDays(todayKey(), 7) : x.due } : x)), activity: [log(`${b.name}: invoice ${inv} marked ${status.toLowerCase()}`, b.projectId), ...s.activity],
        notifications: status === 'Invoiced' ? [note(clientKey(b.projectId), `New invoice ${inv}: ${b.name}, ${pkr(b.amount, { compact: false })}`, '/client/budget'), ...s.notifications] : s.notifications }))
      get().toast(status === 'Paid' ? 'Payment recorded (demo, no real money moves).' : `Invoice ${inv} issued to the client.`)
    },

    // ---------- selections (BLD-06, BLD-23)
    chooseOption: (selId, optionId) => {
      const s = get(); const x = s.selections.find((y) => y.id === selId); const o = x.options.find((y) => y.id === optionId); const p = projectById(s, x.projectId)
      set((st) => ({ selections: st.selections.map((y) => (y.id === selId ? { ...y, chosenId: optionId, status: 'Chosen', decidedAt: now(), decidedBy: who(st) } : y)),
        activity: [log(`Chose ${o.name} for ${x.name}`, x.projectId), ...st.activity], notifications: [note('builder', `${who(st)} chose ${o.name} for ${x.name} on ${p.name}`, `/projects/${p.id}/selections`), ...st.notifications] }))
    },
    approveSelection: (selId) => {
      const x = get().selections.find((y) => y.id === selId)
      set((st) => ({ selections: st.selections.map((y) => (y.id === selId ? { ...y, status: 'Approved', approvedBy: who(st), approvedAt: now() } : y)), activity: [log(`Approved the selection for ${x.name}`, x.projectId), ...st.activity],
        notifications: [note(clientKey(x.projectId), `Your choice for ${x.name} is confirmed and will be ordered.`, '/client/selections'), ...st.notifications] }))
      get().toast('Selection approved. The client was told.')
    },
    reopenSelection: (selId) => set((s) => ({ selections: s.selections.map((y) => (y.id === selId ? { ...y, status: 'Pending', chosenId: null } : y)) })),
    addSelection: (v) => { set((s) => ({ selections: [...s.selections, { id: uid('sel'), status: 'Pending', chosenId: null, ...v }], activity: [log(`Added selection ${v.name}`, v.projectId), ...s.activity], notifications: [note(clientKey(v.projectId), `New selection to make: ${v.name}`, '/client/selections'), ...s.notifications] })); get().toast('Selection sent to the client portal.') },

    // ---------- approvals (BLD-07, BLD-24)
    requestApproval: (v) => { set((s) => ({ approvals: [{ id: uid('apr'), status: 'Pending', requestedAt: now(), requestedBy: who(s), comments: [], attachments: [], ...v }, ...s.approvals], activity: [log(`Requested approval: ${v.title}`, v.projectId), ...s.activity], notifications: [note(clientKey(v.projectId), `Approval needed: ${v.title}`, '/client/approvals'), ...s.notifications] })); get().toast('Approval request sent to the client.') },
    commentApproval: (id, text) => set((s) => {
      const a = s.approvals.find((x) => x.id === id)
      const fromClient = s.session?.role === 'client'
      return { approvals: s.approvals.map((x) => (x.id === id ? { ...x, comments: [...x.comments, { who: who(s), at: now(), text }] } : x)), notifications: [note(fromClient ? 'builder' : clientKey(a.projectId), `${who(s)} commented on “${a.title}”`, fromClient ? `/projects/${a.projectId}/approvals` : `/client/approvals/${id}`), ...s.notifications] }
    }),
    decideApproval: (id, decision, comment) => {
      const a = get().approvals.find((x) => x.id === id)
      set((s) => ({ approvals: s.approvals.map((x) => (x.id === id ? { ...x, status: decision, decidedAt: now(), decidedBy: who(s), comments: comment ? [...x.comments, { who: who(s), at: now(), text: comment }] : x.comments } : x)),
        activity: [log(`${decision} “${a.title}”`, a.projectId), ...s.activity], notifications: [note('builder', `${who(s)} ${decision.toLowerCase()} “${a.title}”`, `/projects/${a.projectId}/approvals`), ...s.notifications] }))
      get().toast(`${decision}. Your decision is recorded with the date and time.`)
    },

    // ---------- change orders (BLD-08, BLD-24)
    saveChangeOrder: (v) => {
      const s = get()
      if (v.id && s.changeOrders.some((c) => c.id === v.id)) { set((st) => ({ changeOrders: st.changeOrders.map((c) => (c.id === v.id ? { ...c, ...v } : c)) })); return v.id }
      const p = projectById(s, v.projectId)
      const n = s.changeOrders.filter((c) => c.projectId === v.projectId).length + 1
      const id = `CO-${p.code.slice(4)}-${String(n).padStart(2, '0')}`
      const fromSite = s.session?.role === 'site'
      set((st) => ({ changeOrders: [...st.changeOrders, { comments: [], attachments: [], ...v, id, status: 'Draft', createdAt: now(), raisedBy: who(st) }], activity: [log(`Raised change order ${id}: ${v.title}`, v.projectId), ...st.activity],
        notifications: fromSite ? [note('builder', `${who(st)} raised a change request on ${p.name}: ${v.title}`, `/change-orders/${id}`), ...st.notifications] : st.notifications }))
      return id
    },
    sendChangeOrder: (id) => {
      const c = get().changeOrders.find((x) => x.id === id)
      set((s) => ({ changeOrders: s.changeOrders.map((x) => (x.id === id ? { ...x, status: 'Sent', sentAt: now() } : x)), activity: [log(`Sent change order ${id} to the client`, c.projectId), ...s.activity], notifications: [note(clientKey(c.projectId), `Change order ${id} is waiting for your approval: ${c.title}`, `/client/change-orders/${id}`), ...s.notifications] }))
      get().toast('Change order sent to the client portal.')
    },
    commentChangeOrder: (id, text) => set((s) => {
      const c = s.changeOrders.find((x) => x.id === id)
      const fromClient = s.session?.role === 'client'
      return { changeOrders: s.changeOrders.map((x) => (x.id === id ? { ...x, comments: [...x.comments, { who: who(s), at: now(), text }] } : x)), notifications: [note(fromClient ? 'builder' : clientKey(c.projectId), `${who(s)} commented on ${id}`, fromClient ? `/change-orders/${id}` : `/client/change-orders/${id}`), ...s.notifications] }
    }),
    /** Approval updates contract value, the budget line, billing and the schedule, and is logged. */
    decideChangeOrder: (id, decision, comment) => {
      const s = get(); const c = s.changeOrders.find((x) => x.id === id); const p = projectById(s, c.projectId)
      const before = contractValue(s, p)
      const patch = {}
      if (decision === 'Approved') {
        const line = s.budgetLines.find((l) => l.projectId === c.projectId && l.category === c.category)
        patch.budgetLines = line ? s.budgetLines.map((l) => (l.id === line.id ? { ...l, budget: l.budget + c.costImpact } : l)) : [...s.budgetLines, { id: `${c.projectId}-${c.category}`, projectId: c.projectId, category: c.category, budget: c.costImpact }]
        patch.billing = [...s.billing, { id: uid('bill'), projectId: c.projectId, name: `Change order ${id}: ${c.title}`, amount: c.costImpact, pct: null, due: addDays(todayKey(), 14), status: 'Upcoming' }]
        if (c.daysImpact > 0) {
          const t = s.tasks.find((x) => x.id === c.taskId)
          const pivot = t ? t.plannedEnd : todayKey()
          patch.tasks = s.tasks.map((x) => {
            if (x.projectId !== c.projectId) return x
            if (t && x.id === t.id) return { ...x, plannedEnd: addDays(x.plannedEnd, c.daysImpact) }
            if (x.plannedStart >= pivot && x.progress < 100) return { ...x, plannedStart: addDays(x.plannedStart, c.daysImpact), plannedEnd: addDays(x.plannedEnd, c.daysImpact) }
            return x
          })
          patch.projects = s.projects.map((x) => (x.id === p.id ? { ...x, end: addDays(x.end, c.daysImpact) } : x))
        }
      }
      set((st) => ({ ...patch, changeOrders: st.changeOrders.map((x) => (x.id === id ? { ...x, status: decision, decidedAt: now(), decidedBy: who(st), applied: decision === 'Approved', comments: comment ? [...x.comments, { who: who(st), at: now(), text: comment }] : x.comments } : x)),
        activity: [log(decision === 'Approved' ? `Approved change order ${id}. Contract ${pkr(before, { compact: false })} → ${pkr(before + c.costImpact, { compact: false })}${c.daysImpact ? `, schedule +${c.daysImpact} days` : ''}` : `Rejected change order ${id}`, c.projectId), ...st.activity],
        notifications: [note('builder', `${who(st)} ${decision.toLowerCase()} change order ${id}: ${c.title}`, `/change-orders/${id}`), note(siteKey(c.projectId), `Change order ${id} was ${decision.toLowerCase()}`, '/site'), ...st.notifications] }))
      get().toast(decision === 'Approved' ? 'Approved. Contract value, budget and schedule are updated.' : 'Change order rejected. Your reason is recorded.')
    },

    // ---------- daily logs (BLD-09, BLD-30)
    submitLog: (v) => {
      const id = uid('log')
      const p = projectById(get(), v.projectId)
      set((s) => ({ dailyLogs: [{ id, status: 'Submitted', shared: false, author: who(s), date: todayKey(), ...v }, ...s.dailyLogs],
        photos: [...(v.photos || []).map((src, i) => ({ id: uid('ph'), projectId: v.projectId, src, caption: `Daily log photo ${i + 1}`, phase: v.phase || 'Site', area: 'Site', date: todayKey(), tags: ['daily log'], clientVisible: false, by: who(s) })), ...s.photos],
        activity: [log(`Submitted the daily log for ${p.name}`, v.projectId), ...s.activity], notifications: [note('builder', `${who(s)} submitted the daily log for ${p.name}`, '/daily-logs'), ...s.notifications] }))
      return id
    },
    approveLog: (id, share) => {
      const l = get().dailyLogs.find((x) => x.id === id)
      set((s) => ({ dailyLogs: s.dailyLogs.map((x) => (x.id === id ? { ...x, status: 'Approved', shared: share, approvedBy: who(s) } : x)),
        photos: share ? s.photos.map((ph) => (l.photos?.includes(ph.src) && ph.projectId === l.projectId ? { ...ph, clientVisible: true } : ph)) : s.photos,
        activity: [log(`Approved the daily log of ${l.date}${share ? ' and shared it with the client' : ''}`, l.projectId), ...s.activity],
        notifications: share ? [note(clientKey(l.projectId), 'New site report from your project team', '/client/photos'), ...s.notifications] : s.notifications }))
      get().toast(share ? 'Approved and shared with the client.' : 'Daily log approved.')
    },
    shareLog: (id, shared) => set((s) => ({ dailyLogs: s.dailyLogs.map((x) => (x.id === id ? { ...x, shared } : x)) })),

    // ---------- photos (BLD-10)
    addPhotos: (projectId, srcs, meta) => { set((s) => ({ photos: [...srcs.map((src) => ({ id: uid('ph'), projectId, src, date: todayKey(), tags: [], clientVisible: true, by: who(s), caption: 'Site photo', phase: 'Site', area: 'Site', ...meta })), ...s.photos], activity: [log(`Uploaded ${srcs.length} photo${srcs.length === 1 ? '' : 's'}`, projectId), ...s.activity] })); get().toast(`${srcs.length} photo${srcs.length === 1 ? '' : 's'} added to the photo log.`) },
    updatePhoto: (id, patch) => set((s) => ({ photos: s.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
    deletePhoto: (id) => set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),

    // ---------- punch list and issues (BLD-11, BLD-12)
    addPunch: (v) => { set((s) => ({ punch: [{ id: uid('pu'), status: 'Open', createdAt: now(), ...v }, ...s.punch], activity: [log(`Added snag: ${v.title}`, v.projectId), ...s.activity] })); get().toast('Snag added to the punch list.') },
    setPunch: (id, status) => set((s) => ({ punch: s.punch.map((p) => (p.id === id ? { ...p, status, closedAt: status === 'Closed' ? now() : null } : p)) })),
    addIssue: (v) => { const s = get(); const n = 35 + s.issues.length; const id = `${v.kind === 'RFI' ? 'RFI' : 'ISS'}-${String(n).padStart(3, '0')}`; set((st) => ({ issues: [{ id, status: 'Open', createdAt: now(), raisedBy: who(st), ...v }, ...st.issues], activity: [log(`Raised ${id}: ${v.title}`, v.projectId), ...st.activity] })); get().toast(`${id} raised and assigned.`) },
    answerIssue: (id, answer, close) => set((s) => ({ issues: s.issues.map((i) => (i.id === id ? { ...i, answer: answer ?? i.answer, status: close ? 'Closed' : 'Answered', answeredAt: now(), answeredBy: who(s) } : i)) })),

    // ---------- documents (BLD-13)
    uploadDoc: (v) => {
      const ex = get().documents.find((d) => d.projectId === v.projectId && d.name === v.name)
      if (ex) {
        const nv = /^R\d+$/.test(ex.version) ? `R${+ex.version.slice(1) + 1}` : String(+ex.version + 1 || 2)
        set((s) => ({ documents: s.documents.map((d) => (d.id === ex.id ? { ...d, ...v, version: nv, uploadedAt: now(), by: who(s), history: [{ version: ex.version, at: ex.uploadedAt }, ...ex.history] } : d)), activity: [log(`Uploaded ${v.name} version ${nv}`, v.projectId), ...s.activity] }))
        get().toast(`New version ${nv} saved. Earlier versions are kept.`)
      } else {
        set((s) => ({ documents: [{ id: uid('doc'), version: '1', uploadedAt: now(), by: who(s), history: [], ...v }, ...s.documents], activity: [log(`Uploaded ${v.name}`, v.projectId), ...s.activity], notifications: v.clientVisible ? [note(clientKey(v.projectId), `New document: ${v.name}`, '/client/documents'), ...s.notifications] : s.notifications }))
        get().toast('Document uploaded.')
      }
    },
    updateDoc: (id, patch) => set((s) => ({ documents: s.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
    deleteDoc: (id) => set((s) => ({ documents: s.documents.filter((d) => d.id !== id) })),

    // ---------- subcontractors and purchase orders (BLD-14)
    addSub: (v) => { set((s) => ({ subcontractors: [...s.subcontractors, { id: uid('s'), rating: 4.5, compliance: [], ...v }] })); get().toast(`${v.name} added.`) },
    addPackage: (v) => set((s) => ({ packages: [...s.packages, { id: uid('wp'), paid: 0, status: 'Not started', ...v }] })),
    addPO: (v) => { const id = `PO-${7730 + get().purchaseOrders.length}`; set((s) => ({ purchaseOrders: [{ id, ordered: todayKey(), status: 'Ordered', ...v }, ...s.purchaseOrders], costs: [...s.costs, { id: uid('cost'), projectId: v.projectId, category: v.category || 'Materials', type: 'Committed', amount: v.amount, note: `${v.items} (${id})`, vendor: v.supplier, date: todayKey(), poId: id }], activity: [log(`Issued ${id} to ${v.supplier}`, v.projectId), ...s.activity] })); get().toast(`${id} issued. Added to committed costs.`) },
    receivePO: (id) => set((s) => ({ purchaseOrders: s.purchaseOrders.map((p) => (p.id === id ? { ...p, status: 'Delivered', deliveredAt: todayKey() } : p)), costs: s.costs.map((c) => (c.poId === id ? { ...c, type: 'Actual' } : c)) })),

    // ---------- estimates (BLD-05)
    saveEstimate: (v) => {
      if (v.id && get().estimates.some((e) => e.id === v.id)) { set((s) => ({ estimates: s.estimates.map((e) => (e.id === v.id ? { ...e, ...v } : e)) })); return v.id }
      const id = `EST-${1043 + get().estimates.length - 3}`
      set((s) => ({ estimates: [{ status: 'Draft', version: 1, markupPct: 15, taxPct: 0, createdAt: now(), by: who(s), notes: '', history: [], lines: [], ...v, id }, ...s.estimates] }))
      return id
    },
    newEstimateVersion: (id, note) => set((s) => ({ estimates: s.estimates.map((e) => (e.id === id ? { ...e, version: e.version + 1, status: 'Draft', history: [...e.history, { version: e.version, at: now(), total: estimateTotals(e).total, note: note || `Version ${e.version}` }] } : e)) })),
    sendEstimate: (id) => {
      const e = get().estimates.find((x) => x.id === id)
      set((s) => ({ estimates: s.estimates.map((x) => (x.id === id ? { ...x, status: 'Sent', sentAt: now() } : x)), notifications: e.clientId ? [note(`client:${e.clientId}`, `Your estimate ${id} is ready to review`, `/client/estimate/${id}`), ...s.notifications] : s.notifications, activity: [log(`Sent estimate ${id} version ${e.version}`, e.projectId), ...s.activity] }))
      get().toast(e.clientId ? 'Quote sent to the client portal.' : 'Marked as sent. Print the PDF quote to share it.')
    },
    decideEstimate: (id, decision) => {
      const e = get().estimates.find((x) => x.id === id)
      set((s) => ({ estimates: s.estimates.map((x) => (x.id === id ? { ...x, status: decision, approvedAt: now(), approvedBy: who(s) } : x)), activity: [log(`${decision} estimate ${id}`, e.projectId), ...s.activity], notifications: [note('builder', `${who(s)} ${decision.toLowerCase()} estimate ${id}`, `/estimates/${id}`), ...s.notifications] }))
      get().toast(decision === 'Approved' ? 'Thank you. Your approval is recorded.' : 'Estimate declined. The team will be in touch.')
    },
    /** Approved estimate becomes the project budget and contract value. */
    estimateToBudget: (id) => {
      const s = get(); const e = s.estimates.find((x) => x.id === id); const t = estimateTotals(e)
      const map = { 'Strip-out': 'Labour', Services: 'Electrical', Flooring: 'Finishes', Tiling: 'Finishes', Joinery: 'Subcontractors', Bathrooms: 'Plumbing', Fittings: 'Plumbing', Finishes: 'Finishes', Foundation: 'Materials', Structure: 'Materials', Roof: 'Materials' }
      const sums = {}
      t.lines.forEach((l) => { const c = map[l.section] || 'Materials'; sums[c] = (sums[c] || 0) + l.total })
      sums.Contingency = Math.round(t.cost * 0.03)
      set((st) => ({ budgetLines: [...st.budgetLines.filter((l) => l.projectId !== e.projectId), ...Object.entries(sums).map(([c, b]) => ({ id: `${e.projectId}-${c}`, projectId: e.projectId, category: c, budget: Math.round(b) }))],
        projects: st.projects.map((p) => (p.id === e.projectId ? { ...p, contractOriginal: t.total, status: 'Active', stageLabel: 'Mobilising' } : p)),
        billing: [...st.billing.filter((b) => b.projectId !== e.projectId), ...[['Advance', 30], ['Services complete', 30], ['Joinery complete', 30], ['Handover', 10]].map(([n, pct], i) => ({ id: uid('bill'), projectId: e.projectId, name: n, pct, amount: Math.round(t.total * pct / 100), due: addDays(projectById(st, e.projectId).start, i * 20), status: 'Upcoming' }))],
        activity: [log(`Estimate ${id} converted into the project budget (${pkr(t.total, { compact: false })})`, e.projectId), ...st.activity] }))
      get().toast('Budget, contract value and billing schedule created from the estimate.')
    },

    // ---------- updates and messages (BLD-22, BLD-27)
    publishUpdate: (v) => { set((s) => ({ updates: [{ id: uid('up'), publishedAt: now(), by: who(s), ...v }, ...s.updates], activity: [log(`Published the weekly update “${v.title}”`, v.projectId), ...s.activity], notifications: [note(clientKey(v.projectId), `New weekly update: ${v.title}`, '/client/photos'), ...s.notifications] })); get().toast('Update published to the client portal.') },
    sendMessage: (projectId, text, extra) => set((s) => {
      const fromClient = s.session?.role === 'client'
      const msgs = [{ id: uid('m'), projectId, from: fromClient ? 'client' : 'team', who: who(s), text, at: now() }]
      if (extra) msgs.push({ id: uid('m'), projectId, at: new Date(Date.now() + 1000).toISOString(), ...extra })
      return { messages: [...s.messages, ...msgs], notifications: [note(fromClient ? 'builder' : clientKey(projectId), `New message from ${who(s)}`, fromClient ? `/projects/${projectId}/messages` : '/client/messages'), ...s.notifications] }
    }),

    // ---------- team tasks (BLD-15)
    addTeamTask: (v) => set((s) => ({ teamTasks: [{ id: uid('tt'), status: 'To do', ...v }, ...s.teamTasks], notifications: v.assignee?.startsWith('u-') && userById(s, v.assignee)?.role === 'site' ? [note(`site:${v.assignee}`, `New task: ${v.title}`, '/site/tasks'), ...s.notifications] : s.notifications })),
    setTeamTask: (id, status) => set((s) => ({ teamTasks: s.teamTasks.map((t) => (t.id === id ? { ...t, status } : t)) })),
  }
}, { name: 'estatesphere-build-v1', version: 1, storage: safeStorage, partialize: (s) => { const { toasts, ...rest } = s; return rest } }))
