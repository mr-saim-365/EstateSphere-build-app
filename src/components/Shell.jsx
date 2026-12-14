import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, FolderKanban, Calculator, FileDiff, BadgeCheck, ClipboardList, HardHat, MessageSquare, BarChart3, Settings, Bell, LogOut, Menu, X, Search,
  Home, CalendarRange, Images, Palette, Wallet, FolderOpen, Box, Camera, ListChecks, Wrench, FilePlus2, ChevronDown,
} from 'lucide-react'
import clsx from 'clsx'
import { Avatar, Logo } from './ui'
import { useBuild } from '../store'
import { Toasts } from './kit'
import { projectsFor, projectById, clientById, userById } from '../lib/calc'
import { ago } from '../lib/format'

const NAV = {
  builder: [
    ['/', 'Dashboard', LayoutDashboard, true], ['/projects', 'Projects', FolderKanban], ['/estimates', 'Estimates', Calculator], ['/change-orders', 'Change orders', FileDiff],
    ['/approvals', 'Approvals and selections', BadgeCheck], ['/daily-logs', 'Daily logs', ClipboardList], ['/subcontractors', 'Subcontractors', HardHat], ['/messages', 'Client messages', MessageSquare],
    ['/reports', 'Reports', BarChart3], ['/settings', 'Settings', Settings],
  ],
  client: [
    ['/client', 'Home', Home, true], ['/client/timeline', 'Timeline', CalendarRange], ['/client/photos', 'Photos and updates', Images], ['/client/selections', 'Selections', Palette],
    ['/client/approvals', 'Approvals and changes', BadgeCheck], ['/client/budget', 'Budget and payments', Wallet], ['/client/documents', 'Documents', FolderOpen], ['/client/messages', 'Messages', MessageSquare], ['/client/walkthrough', '3D walkthrough', Box],
  ],
  site: [['/site', 'Today', Home, true], ['/site/log', 'Daily log', ClipboardList], ['/site/photos', 'Photos', Camera], ['/site/tasks', 'Tasks', ListChecks], ['/site/punch', 'Punch list', Wrench], ['/site/change', 'Change request', FilePlus2]],
}
const ROLE_LABEL = { builder: 'Builder workspace', client: 'Client portal', site: 'Site team' }

export function useMe() {
  const s = useBuild()
  const se = s.session
  if (!se) return null
  if (se.role === 'client') { const c = clientById(s, se.id); return { name: c.name, tone: c.tone, key: `client:${c.id}`, sub: 'Client' } }
  const u = userById(s, se.id)
  return { name: u.name, tone: u.tone, key: se.role === 'builder' ? 'builder' : `site:${u.id}`, sub: u.title }
}

/** The project the client or site supervisor is looking at. */
export function useCurrentProject() {
  const s = useBuild()
  const mine = projectsFor(s)
  const pick = s.session?.projectId && mine.find((p) => p.id === s.session.projectId)
  return pick || mine[0] || null
}

export default function Shell({ role }) {
  const session = useBuild((s) => s.session)
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  useEffect(() => { setMenu(false); window.scrollTo(0, 0) }, [loc.pathname])
  if (!session) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  if (session.role !== role) return <Navigate to={home(session.role)} replace />
  if (role === 'site') return <SiteShell />
  const Nav = () => (
    <nav className="flex flex-col gap-0.5" aria-label="Main">
      {NAV[role].map(([to, label, I, end]) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => clsx('flex items-center gap-3 rounded-lg px-3 h-10 text-[15px] font-medium transition-colors', isActive ? 'bg-white/12 text-white shadow-[inset_3px_0_0_var(--color-brass)]' : 'text-white/70 hover:text-white hover:bg-white/6')}>
          <I className="h-[18px] w-[18px]" />{label}
        </NavLink>
      ))}
    </nav>
  )
  return (
    <div className="min-h-screen bg-stone">
      <div className="flex">
        <aside className="hidden lg:flex sticky top-0 h-screen w-64 shrink-0 flex-col bg-bld-dark px-3 py-5 overflow-y-auto">
          <Link to={home(role)} className="px-3"><Logo light small /></Link>
          <p className="px-3 mt-1 text-xs text-white/60">{ROLE_LABEL[role]}</p>
          {role === 'client' && <ProjectSwitch dark />}
          <div className="mt-6"><Nav /></div>
        </aside>
        {menu && (
          <div className="lg:hidden fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="absolute inset-0 bg-ink/50" onClick={() => setMenu(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-bld-dark px-3 py-5 animate-fade">
              <div className="flex items-center justify-between px-3"><Logo light small /><button onClick={() => setMenu(false)} className="text-white" aria-label="Close menu"><X /></button></div>
              {role === 'client' && <ProjectSwitch dark />}
              <div className="mt-6"><Nav /></div>
            </aside>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <TopBar role={role} onMenu={() => setMenu(true)} />
          <main className={clsx('px-4 sm:px-6 lg:px-8 py-6', role === 'builder' ? 'max-w-[1500px]' : 'max-w-5xl')}><Outlet /></main>
        </div>
      </div>
      {role === 'client' && (
        <nav className="lg:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]" aria-label="Quick links">
          {[NAV.client[0], NAV.client[1], NAV.client[2], NAV.client[4], NAV.client[7]].map(([to, label, I, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => clsx('flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium', isActive ? 'text-bld' : 'text-slate')}><I className="h-5 w-5" />{label.split(' ')[0]}</NavLink>
          ))}
        </nav>
      )}
      {role === 'client' && <div className="lg:hidden h-16" />}
      <Toasts />
    </div>
  )
}
export const home = (role) => ({ builder: '/', client: '/client', site: '/site' }[role] || '/login')

function ProjectSwitch({ dark }) {
  const s = useBuild()
  const mine = projectsFor(s)
  const cur = useCurrentProject()
  if (mine.length < 2) return cur ? <p className={clsx('px-3 mt-4 text-sm font-semibold', dark ? 'text-white' : '')}>{cur.name}</p> : null
  return (
    <label className="block px-3 mt-4">
      <span className={clsx('text-xs', dark ? 'text-white/60' : 'text-slate')}>Project</span>
      <select className={clsx('mt-1 w-full rounded-lg h-10 px-2 text-sm', dark ? 'bg-white/10 text-white border border-white/20' : 'field')} value={cur?.id} onChange={(e) => s.login({ ...s.session, projectId: e.target.value })}>
        {mine.map((p) => <option key={p.id} value={p.id} className="text-ink">{p.name}</option>)}
      </select>
    </label>
  )
}

function Bell_({ me }) {
  const s = useBuild()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => { const h = (e) => !ref.current?.contains(e.target) && setOpen(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  const mine = s.notifications.filter((n) => n.for === me.key)
  const unread = mine.filter((n) => !n.read).length
  return (
    <div className="relative" ref={ref}>
      <button className="btn btn-ghost btn-sm relative" onClick={() => setOpen(!open)} aria-label={`Notifications, ${unread} unread`} aria-expanded={open}>
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="num absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-[min(92vw,370px)] rounded-xl border border-line bg-white shadow-float z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-line"><p className="font-semibold">Notifications</p><button onClick={() => s.markAllRead(me.key)} className="text-sm text-slate hover:text-ink">Mark all read</button></div>
          <ul className="max-h-96 overflow-y-auto">
            {mine.length === 0 && <li className="px-4 py-6 text-center text-slate">You are all caught up.</li>}
            {mine.slice(0, 15).map((n) => (
              <li key={n.id}><button onClick={() => { s.markRead(n.id); setOpen(false); n.link && nav(n.link) }} className={clsx('w-full text-left px-4 py-3 hover:bg-mist flex gap-3', !n.read && 'bg-bld-light/40')}>
                <span className={clsx('mt-1.5 h-2 w-2 rounded-full shrink-0', n.read ? 'bg-transparent' : 'bg-bld')} />
                <span><span className="block text-[15px] leading-snug">{n.text}</span><span className="text-xs text-slate">{ago(n.at)}</span></span>
              </button></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function AccountMenu({ me, role }) {
  const s = useBuild()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => { const h = (e) => !ref.current?.contains(e.target) && setOpen(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-mist" aria-expanded={open} aria-label="Account menu">
        <Avatar agent={me} size={34} />
        <span className="hidden sm:block text-left leading-tight"><span className="block text-sm font-semibold">{me.name}</span><span className="block text-xs text-slate">{me.sub}</span></span>
        <ChevronDown className="hidden sm:block h-4 w-4 text-slate" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-60 rounded-xl border border-line bg-white py-1.5 shadow-float z-50">
          <p className="px-4 py-2 text-xs text-slate">{ROLE_LABEL[role]}</p>
          <button onClick={() => { s.logout(); nav('/login') }} className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-mist text-left"><LogOut className="h-4 w-4" />Sign out</button>
        </div>
      )}
    </div>
  )
}

function TopBar({ role, onMenu }) {
  const s = useBuild()
  const me = useMe()
  const nav = useNavigate()
  const cur = useCurrentProject()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const results = useMemo(() => (role === 'builder' ? globalSearch(s, q) : []), [q, s, role])
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-white/95 backdrop-blur px-4 sm:px-6 lg:px-8">
      <button className="lg:hidden btn btn-ghost btn-sm" onClick={onMenu} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
      {role === 'builder' ? (
        <div className="relative flex-1 max-w-md" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate" />
          <input className="field h-10 pl-9" placeholder="Search projects, change orders, tasks, documents" value={q} onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} aria-label="Search everything" />
          {open && q.length > 1 && (
            <div className="absolute mt-1.5 w-full max-h-[70vh] overflow-y-auto rounded-xl border border-line bg-white py-2 shadow-float">
              {results.length === 0 && <p className="px-4 py-3 text-sm text-slate">Nothing matches “{q}”.</p>}
              {results.map((g) => (
                <div key={g.group} className="py-1">
                  <p className="px-4 py-1 text-xs font-semibold text-slate">{g.group}</p>
                  {g.items.slice(0, 6).map((it) => <button key={it.to + it.label} onClick={() => { nav(it.to); setQ(''); setOpen(false) }} className="w-full text-left px-4 py-2 hover:bg-mist"><span className="font-medium">{it.label}</span>{it.sub && <span className="block text-sm text-slate">{it.sub}</span>}</button>)}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : <p className="font-display text-lg font-semibold truncate">{cur?.name}</p>}
      <div className="ml-auto flex items-center gap-1.5"><Bell_ me={me} /><AccountMenu me={me} role={role} /></div>
    </header>
  )
}

function globalSearch(s, q) {
  const n = q.toLowerCase().trim()
  if (n.length < 2) return []
  const has = (...xs) => xs.filter(Boolean).join(' ').toLowerCase().includes(n)
  const pn = (id) => projectById(s, id)?.name
  return [
    { group: 'Projects', items: s.projects.filter((p) => has(p.name, p.code, p.address, clientById(s, p.clientId)?.name)).map((p) => ({ label: `${p.code} ${p.name}`, sub: p.address, to: `/projects/${p.id}` })) },
    { group: 'Change orders', items: s.changeOrders.filter((c) => has(c.id, c.title)).map((c) => ({ label: `${c.id}: ${c.title}`, sub: `${c.status}, ${pn(c.projectId)}`, to: `/change-orders/${c.id}` })) },
    { group: 'Tasks', items: s.tasks.filter((t) => has(t.name)).map((t) => ({ label: t.name, sub: pn(t.projectId), to: `/projects/${t.projectId}/schedule` })) },
    { group: 'Documents', items: s.documents.filter((d) => has(d.name, d.category)).map((d) => ({ label: d.name, sub: `${d.category}, ${pn(d.projectId)}`, to: `/projects/${d.projectId}/documents` })) },
    { group: 'Estimates', items: s.estimates.filter((e) => has(e.id, e.title)).map((e) => ({ label: `${e.id}: ${e.title}`, sub: e.status, to: `/estimates/${e.id}` })) },
    { group: 'Issues and RFIs', items: s.issues.filter((i) => has(i.id, i.title)).map((i) => ({ label: `${i.id}: ${i.title}`, sub: pn(i.projectId), to: `/projects/${i.projectId}/issues` })) },
    { group: 'Subcontractors', items: s.subcontractors.filter((x) => has(x.name, x.trade, x.contact)).map((x) => ({ label: x.name, sub: x.trade, to: '/subcontractors' })) },
  ].filter((g) => g.items.length)
}

/** Phone-first shell for the site supervisor (BLD-30). On a desktop it shows as a phone-width column. */
function SiteShell() {
  const s = useBuild()
  const me = useMe()
  const cur = useCurrentProject()
  const mine = projectsFor(s)
  return (
    <div className="min-h-screen bg-mist/60">
      <div className="mx-auto max-w-[560px] min-h-screen bg-stone sm:border-x sm:border-line flex flex-col">
        <header className="sticky top-0 z-40 bg-bld-dark text-white px-4 pt-[max(env(safe-area-inset-top),12px)] pb-3">
          <div className="flex items-center justify-between gap-3">
            <Logo light small />
            <div className="flex items-center gap-1 [&_.btn-ghost]:text-white [&_.btn-ghost:hover]:bg-white/10"><Bell_ me={me} /><SiteAccount me={me} /></div>
          </div>
          <label className="mt-3 block">
            <span className="sr-only">Project</span>
            <select className="w-full rounded-lg h-11 px-3 bg-white/10 border border-white/20 text-white font-semibold" value={cur?.id} onChange={(e) => s.login({ ...s.session, projectId: e.target.value })}>
              {mine.map((p) => <option key={p.id} value={p.id} className="text-ink">{p.name}</option>)}
            </select>
          </label>
        </header>
        <main className="flex-1 px-4 py-5 pb-28"><Outlet /></main>
        <nav className="fixed bottom-0 inset-x-0 z-40 mx-auto max-w-[560px] grid grid-cols-6 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]" aria-label="Site menu">
          {NAV.site.map(([to, label, I, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => clsx('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium', isActive ? 'text-bld' : 'text-slate')}><I className="h-5 w-5" />{label.split(' ')[0]}</NavLink>
          ))}
        </nav>
      </div>
      <Toasts />
    </div>
  )
}
function SiteAccount({ me }) {
  const s = useBuild()
  const nav = useNavigate()
  return <button onClick={() => { s.logout(); nav('/login') }} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/10" aria-label={`Sign out ${me.name}`}><Avatar agent={me} size={30} className="ring-2 ring-white/30" /><LogOut className="h-4 w-4" /></button>
}
