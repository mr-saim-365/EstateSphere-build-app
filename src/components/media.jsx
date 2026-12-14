import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, X, Map as MapIcon, RotateCw, Move, Diamond } from 'lucide-react'
import { fmtDate } from '../lib/format'
import { diffDays, addDays, todayKey, toDate } from '../lib/calc'

/** Before and after comparison slider (BLD-10, BLD-28). Drag, click or use the arrow keys. */
export function BeforeAfter({ before, after, beforeLabel = 'Before', afterLabel = 'After', className, alt = '' }) {
  const [pos, setPos] = useState(50)
  const ref = useRef(null)
  const drag = useRef(false)
  const move = useCallback((clientX) => { const r = ref.current.getBoundingClientRect(); setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100))) }, [])
  useEffect(() => {
    const up = () => { drag.current = false }
    const mv = (e) => drag.current && move(e.touches ? e.touches[0].clientX : e.clientX)
    window.addEventListener('pointerup', up); window.addEventListener('pointermove', mv)
    return () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointermove', mv) }
  }, [move])
  return (
    <div ref={ref} className={clsx('relative select-none overflow-hidden rounded-xl bg-mist aspect-[3/2] touch-none', className)} onPointerDown={(e) => { drag.current = true; move(e.clientX) }}>
      <img src={after} alt={`${afterLabel}${alt ? `: ${alt}` : ''}`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      <img src={before} alt={`${beforeLabel}${alt ? `: ${alt}` : ''}`} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} draggable={false} />
      <span className="absolute left-3 top-3 rounded-md bg-ink/75 px-2 py-1 text-xs font-semibold text-white">{beforeLabel}</span>
      <span className="absolute right-3 top-3 rounded-md bg-ink/75 px-2 py-1 text-xs font-semibold text-white">{afterLabel}</span>
      <div className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.15)]" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-float"><ChevronLeft className="h-4 w-4 -mr-1" /><ChevronRight className="h-4 w-4 -ml-1" /></span>
      </div>
      <input type="range" min="0" max="100" value={Math.round(pos)} onChange={(e) => setPos(+e.target.value)} aria-label={`Compare ${beforeLabel} and ${afterLabel}`} className="absolute inset-x-0 bottom-0 h-8 w-full opacity-0 cursor-ew-resize" />
    </div>
  )
}

/** Material swatches for selections, drawn with CSS so they always load. */
const SW = {
  marble: 'repeating-linear-gradient(115deg,transparent 0 34px,rgb(150 130 105/.35) 35px,transparent 37px), repeating-linear-gradient(160deg,transparent 0 61px,rgb(170 150 125/.25) 62px,transparent 64px), linear-gradient(135deg,#f3eee6 0%,#e9e1d4 40%,#f6f2ec 55%,#ddd2c2 70%,#f2ece3 100%)',
  tile: 'repeating-linear-gradient(0deg,transparent 0 58px,#f5f2ee 58px 60px), repeating-linear-gradient(90deg,transparent 0 118px,#f5f2ee 118px 120px), linear-gradient(#cfcac3,#c6c1b9)',
  oak: 'repeating-linear-gradient(90deg,#b98b5a 0 46px,#a97b4b 46px 48px,#c49766 48px 94px,#9e7043 94px 96px), repeating-linear-gradient(0deg,rgb(0 0 0/.04) 0 3px,transparent 3px 7px)',
  white: 'linear-gradient(135deg,#faf8f4,#efebe4)', sand: 'radial-gradient(circle at 30% 30%,#e7d3b0,#cdb28a)',
  quartzWhite: 'repeating-linear-gradient(130deg,transparent 0 40px,rgb(150 150 155/.3) 41px,transparent 43px), linear-gradient(120deg,#fbfbfa 0%,#f1f0ee 50%,#fafaf9 100%)',
  quartzGrey: 'linear-gradient(135deg,#b7b5b1,#a6a39e 60%,#b3b0ab)', granite: 'radial-gradient(circle at 20% 30%,#3b3b3d 0 2px,transparent 3px) 0 0/9px 9px, radial-gradient(circle at 70% 60%,#55555a 0 1.5px,transparent 2.5px) 0 0/11px 11px, #1d1d1f',
  sage: 'repeating-linear-gradient(0deg,transparent 0 38px,#e9e6dc 38px 40px), repeating-linear-gradient(90deg,transparent 0 78px,#e9e6dc 78px 80px), linear-gradient(135deg,#9bb09a,#869e86)',
}
export function OptionVisual({ o, className }) {
  if (o.img) return <img src={o.img} alt={o.name} className={clsx('h-full w-full object-cover', className)} />
  return <div role="img" aria-label={`${o.name} sample`} className={clsx('h-full w-full', className)} style={{ background: SW[o.swatch] || SW.white }} />
}

export function Lightbox({ items, index, onClose, onIndex }) {
  useEffect(() => {
    if (index == null) return
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') onIndex((index + 1) % items.length); if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length) }
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k)
  }, [index, items.length, onClose, onIndex])
  if (index == null || !items[index]) return null
  const it = items[index]
  return (
    <div className="fixed inset-0 z-[80] bg-black/90 flex flex-col" role="dialog" aria-modal="true" aria-label="Photo viewer">
      <div className="flex items-center justify-between p-3 text-white"><p className="text-sm">{index + 1} of {items.length}</p><button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10" aria-label="Close"><X /></button></div>
      <div className="relative flex-1 min-h-0 flex items-center justify-center px-12">
        <img src={it.src} alt={it.caption} className="max-h-full max-w-full object-contain rounded-lg" />
        {items.length > 1 && <>
          <button onClick={() => onIndex((index - 1 + items.length) % items.length)} className="absolute left-2 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Previous photo"><ChevronLeft /></button>
          <button onClick={() => onIndex((index + 1) % items.length)} className="absolute right-2 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Next photo"><ChevronRight /></button>
        </>}
      </div>
      <div className="p-4 text-center text-white"><p className="font-semibold">{it.caption}</p>{it.sub && <p className="text-sm text-white/70">{it.sub}</p>}</div>
    </div>
  )
}

/** 3D walkthrough viewer (BLD-28): drag to look around, hotspots to the next room, mini floor plan, full screen. */
export function Walkthrough({ rooms, title, actions }) {
  const [cur, setCur] = useState(rooms[0]?.id)
  const [loading, setLoading] = useState(true)
  const [fade, setFade] = useState(false)
  const [off, setOff] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [auto, setAuto] = useState(true)
  const [plan, setPlan] = useState(() => typeof window === 'undefined' || window.innerWidth >= 640)
  const [full, setFull] = useState(false)
  const box = useRef(null)
  const drag = useRef(null)
  const room = rooms.find((r) => r.id === cur) || rooms[0]
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  useEffect(() => { const t = setTimeout(() => setLoading(false), 900); return () => clearTimeout(t) }, [])
  useEffect(() => {
    if (!auto || loading || reduce) return
    let raf, dir = 1
    const step = () => { setOff((o) => { const n = o + 0.04 * dir; if (Math.abs(n) > 11) dir = -dir; return n }); raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [auto, loading, reduce])
  useEffect(() => { const h = () => setFull(!!document.fullscreenElement); document.addEventListener('fullscreenchange', h); return () => document.removeEventListener('fullscreenchange', h) }, [])
  const go = (id) => { setFade(true); setAuto(false); setTimeout(() => { setCur(id); setOff(0); setZoom(1); setFade(false) }, reduce ? 0 : 250) }
  const lim = 11 + (zoom - 1) * 30
  const onDown = (e) => { drag.current = { x: e.clientX, o: off }; setAuto(false) }
  const onMove = (e) => { if (!drag.current) return; const w = box.current.clientWidth; setOff(Math.max(-lim, Math.min(lim, drag.current.o + ((e.clientX - drag.current.x) / w) * 60))) }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : box.current.parentElement.requestFullscreen?.())
  const links = room.links.map((id) => rooms.find((r) => r.id === id)).filter(Boolean)
  return (
    <div className={clsx('relative overflow-hidden bg-ink text-white', full ? 'h-screen' : 'rounded-2xl')}>
      <div ref={box} className={clsx('relative w-full cursor-grab active:cursor-grabbing touch-none', full ? 'h-full' : 'aspect-[16/10] sm:aspect-[16/8]')} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => { drag.current = null }} onPointerLeave={() => { drag.current = null }}
        onWheel={(e) => setZoom((z) => Math.max(1, Math.min(2, z - e.deltaY * 0.001)))} tabIndex={0} aria-label={`${room.name}. Use left and right arrow keys to look around.`}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') setOff((o) => Math.min(lim, o + 4)); if (e.key === 'ArrowRight') setOff((o) => Math.max(-lim, o - 4)); if (e.key === '+') setZoom((z) => Math.min(2, z + 0.1)); if (e.key === '-') setZoom((z) => Math.max(1, z - 0.1)) }}>
        <img src={room.img} alt={room.name} draggable={false} className={clsx('absolute top-0 h-full max-w-none object-cover transition-opacity duration-300', fade ? 'opacity-0' : 'opacity-100')}
          style={{ width: `${125 * zoom}%`, left: `${-12.5 * zoom - (zoom - 1) * 50 + off}%`, transform: `scale(${1 + (zoom - 1) * 0.15})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30 pointer-events-none" />
        {links.map((r, i) => (
          <button key={r.id} onClick={(e) => { e.stopPropagation(); go(r.id) }} onPointerDown={(e) => e.stopPropagation()} className="absolute flex flex-col items-center gap-1 group" style={{ left: `${(links.length === 1 ? 50 : 25 + (50 * i) / (links.length - 1)) + off * 0.6}%`, bottom: '16%', transform: 'translateX(-50%)' }} aria-label={`Go to ${r.name}`}>
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white/85 text-ink shadow-float group-hover:bg-white group-hover:scale-105 transition"><ChevronRight className="h-6 w-6 -rotate-90" /></span>
            <span className="rounded-md bg-ink/80 px-2 py-0.5 text-xs font-semibold">{r.name}</span>
          </button>
        ))}
        <div className="absolute left-3 top-3 flex items-center gap-2"><span className="rounded-lg bg-ink/75 px-2.5 py-1.5 text-sm font-semibold backdrop-blur">{room.name}</span>{title && <span className="hidden sm:block rounded-lg bg-ink/60 px-2.5 py-1.5 text-xs">{title}</span>}</div>
        <div className="absolute right-3 top-3 flex gap-1.5">
          <button onClick={() => setAuto(!auto)} className={clsx('grid h-9 w-9 place-items-center rounded-lg backdrop-blur', auto ? 'bg-brass text-ink' : 'bg-ink/70')} aria-pressed={auto} aria-label="Auto rotate"><RotateCw className="h-4 w-4" /></button>
          <button onClick={() => setPlan(!plan)} className={clsx('grid h-9 w-9 place-items-center rounded-lg backdrop-blur', plan ? 'bg-white text-ink' : 'bg-ink/70')} aria-pressed={plan} aria-label="Floor plan"><MapIcon className="h-4 w-4" /></button>
          <button onClick={toggleFull} className="grid h-9 w-9 place-items-center rounded-lg bg-ink/70 backdrop-blur" aria-label={full ? 'Exit full screen' : 'Full screen'}>{full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
        </div>
        {plan && rooms.length > 1 && (
          <div className="absolute right-3 bottom-3 w-32 sm:w-48 aspect-[4/3] rounded-lg bg-white/92 p-2 text-ink shadow-float" onPointerDown={(e) => e.stopPropagation()}>
            <p className="text-[10px] font-semibold text-slate">Floor plan</p>
            <div className="relative mt-1 h-[calc(100%-16px)] rounded border-2 border-ink/70 bg-[linear-gradient(90deg,transparent_49.5%,rgb(43_29_20/.25)_49.5%,rgb(43_29_20/.25)_50.5%,transparent_50.5%),linear-gradient(0deg,transparent_49.5%,rgb(43_29_20/.25)_49.5%,rgb(43_29_20/.25)_50.5%,transparent_50.5%)]">
              {rooms.map((r) => (
                <button key={r.id} onClick={() => r.id !== cur && go(r.id)} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${r.x}%`, top: `${r.y}%` }} aria-label={`Jump to ${r.name}`} title={r.name}>
                  <span className={clsx('block rounded-full', r.id === cur ? 'h-3.5 w-3.5 bg-bld ring-4 ring-bld/30' : 'h-2.5 w-2.5 bg-ink/60 hover:bg-ink')} />
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="absolute left-3 bottom-3 hidden sm:flex items-center gap-1.5 text-xs text-white/80"><Move className="h-3.5 w-3.5" />Drag to look around, scroll to zoom</p>
        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-bld-dark">
            <img src={rooms[0].img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 blur-sm" />
            <div className="relative text-center"><p className="font-display text-2xl font-semibold">{title || '3D walkthrough'}</p><p className="mt-1 text-white/70 text-sm">Preparing {rooms[0].name.toLowerCase()}…</p><div className="mx-auto mt-4 h-1 w-40 overflow-hidden rounded-full bg-white/20"><div className="h-full w-1/2 animate-pulse rounded-full bg-brass" /></div></div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar p-3 bg-ink">
        {rooms.map((r) => (
          <button key={r.id} onClick={() => r.id !== cur && go(r.id)} className={clsx('shrink-0 flex items-center gap-2 rounded-lg p-1 pr-3 text-sm', r.id === cur ? 'bg-white text-ink' : 'bg-white/10 hover:bg-white/20')} aria-current={r.id === cur}>
            <img src={r.img} alt="" className="h-9 w-12 rounded object-cover" />{r.name}
          </button>
        ))}
        {actions && <div className="ml-auto flex shrink-0 gap-2 pl-2">{actions}</div>}
      </div>
    </div>
  )
}

/** Timeline chart (BLD-03): planned bar, forecast or actual bar with progress, milestones and a today line. */
export function Gantt({ sc, onTask, compact = false, clientMode = false }) {
  const tasks = clientMode ? sc.tasks.filter((t) => t.clientVisible) : sc.tasks
  const start = tasks.reduce((m, t) => (t.plannedStart < m ? t.plannedStart : m), tasks[0]?.plannedStart || todayKey())
  const end = tasks.reduce((m, t) => (t.fEnd > m ? t.fEnd : t.plannedEnd > m ? t.plannedEnd : m), start)
  const from = addDays(start, -3), to = addDays(end, 7)
  const span = Math.max(14, diffDays(from, to))
  const pct = (k) => (diffDays(from, k) / span) * 100
  const months = useMemo(() => {
    const out = []; const d = toDate(from); d.setDate(1)
    while (d <= toDate(to)) { const k = d.toISOString().slice(0, 10); out.push({ k, label: fmtDate(k, { month: 'short', ...(d.getMonth() === 0 ? { year: '2-digit' } : {}) }) }); d.setMonth(d.getMonth() + 1) }
    return out
  }, [from, to])
  const phases = [...new Set(tasks.map((t) => t.phase))]
  const t0 = pct(todayKey())
  return (
    <div className="overflow-x-auto">
      <div className={clsx(compact ? 'min-w-[720px]' : 'min-w-[900px]')}>
        <div className="grid grid-cols-[minmax(200px,260px)_1fr] border-b border-line text-xs text-slate">
          <div className="px-3 py-2 font-medium">Task</div>
          <div className="relative h-8">{months.map((m) => pct(m.k) >= 0 && <span key={m.k} className="absolute top-2 border-l border-line pl-1" style={{ left: `${pct(m.k)}%` }}>{m.label}</span>)}</div>
        </div>
        {phases.map((ph) => (
          <div key={ph}>
            <div className="grid grid-cols-[minmax(200px,260px)_1fr] bg-mist/50"><div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate">{ph}</div><div /></div>
            {tasks.filter((t) => t.phase === ph).map((t) => {
              const late = t.state === 'Delayed'
              return (
                <div key={t.id} className={clsx('grid grid-cols-[minmax(200px,260px)_1fr] border-b border-line/70', onTask && 'cursor-pointer hover:bg-mist/40')} onClick={onTask ? () => onTask(t) : undefined}>
                  <div className="px-3 py-2 text-sm min-w-0">
                    <p className="truncate font-medium flex items-center gap-1.5">{t.milestone && <Diamond className="h-3.5 w-3.5 text-brass-dark shrink-0" />}{t.name}</p>
                    <p className={clsx('text-xs', late ? 'text-bad font-semibold' : 'text-slate')}>{t.milestone ? fmtDate(t.fEnd, { day: 'numeric', month: 'short' }) : `${t.progress}%`}{late && `, ${t.delay} day${t.delay === 1 ? '' : 's'} late`}</p>
                  </div>
                  <div className="relative h-12">
                    <div className="absolute inset-y-0 w-px bg-bld z-10" style={{ left: `${t0}%` }} aria-hidden />
                    {t.milestone ? (
                      <span className={clsx('absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rotate-45', t.progress >= 100 ? 'bg-ok' : late ? 'bg-bad' : 'bg-brass')} style={{ left: `${pct(t.fEnd)}%` }} title={`${t.name}: ${fmtDate(t.fEnd)}`} />
                    ) : (
                      <>
                        <div className="absolute top-2 h-2 rounded-full border border-ink/25 bg-white" style={{ left: `${pct(t.plannedStart)}%`, width: `${Math.max(0.6, pct(t.plannedEnd) - pct(t.plannedStart))}%` }} title={`Planned ${fmtDate(t.plannedStart)} to ${fmtDate(t.plannedEnd)}`} />
                        <div className={clsx('absolute top-5 h-4 rounded-md overflow-hidden', late ? 'bg-bad/20' : t.progress >= 100 ? 'bg-ok/25' : 'bg-ink/12')} style={{ left: `${pct(t.fStart)}%`, width: `${Math.max(0.8, pct(t.fEnd) - pct(t.fStart))}%` }} title={`${t.progress >= 100 ? 'Actual' : 'Forecast'} ${fmtDate(t.fStart)} to ${fmtDate(t.fEnd)}`}>
                          <div className={clsx('h-full', late ? 'bg-bad' : t.progress >= 100 ? 'bg-ok' : 'bg-ink-soft')} style={{ width: `${t.progress}%` }} />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
        <div className="flex flex-wrap gap-4 px-3 py-3 text-xs text-slate">
          <span className="flex items-center gap-1.5"><span className="h-2 w-5 rounded-full border border-ink/25 bg-white" />Planned</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-5 rounded bg-ink-soft" />Done so far</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-5 rounded bg-ink/12" />Forecast</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-5 rounded bg-bad" />Delayed</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rotate-45 bg-brass" />Milestone</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-px bg-bld" />Today</span>
        </div>
      </div>
    </div>
  )
}

/** Month calendar of tasks (BLD-03 calendar view). */
export function TaskCalendar({ sc, onTask }) {
  const [month, setMonth] = useState(() => { const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 7) })
  const first = new Date(`${month}-01T12:00:00`)
  const startPad = (first.getDay() + 6) % 7
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const cells = [...Array(startPad).fill(null), ...Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)]
  const shift = (n) => { const d = new Date(`${month}-01T12:00:00`); d.setMonth(d.getMonth() + n); setMonth(d.toISOString().slice(0, 7)) }
  const t0 = todayKey()
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button className="btn btn-outline btn-sm" onClick={() => shift(-1)} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
        <p className="font-semibold">{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
        <button className="btn btn-outline btn-sm" onClick={() => shift(1)} aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-px rounded-xl overflow-hidden border border-line bg-line text-sm">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="bg-mist/70 px-2 py-1.5 text-xs font-semibold text-slate">{d}</div>)}
        {cells.map((k, i) => {
          const list = k ? sc.tasks.filter((t) => t.fStart <= k && k <= t.fEnd && (t.progress < 100 || t.actualEnd >= k)) : []
          return (
            <div key={i} className={clsx('bg-white min-h-[88px] p-1.5', !k && 'bg-mist/30')}>
              {k && <p className={clsx('text-xs mb-1', k === t0 ? 'inline-grid h-5 w-5 place-items-center rounded-full bg-bld text-white font-bold' : 'text-slate')}>{+k.slice(8)}</p>}
              {list.slice(0, 3).map((t) => <button key={t.id} onClick={() => onTask?.(t)} className={clsx('block w-full truncate rounded px-1 py-0.5 mb-0.5 text-left text-[11px] font-medium', t.milestone ? 'bg-brass/20 text-brass-dark' : t.state === 'Delayed' ? 'bg-bad/10 text-bad' : t.progress >= 100 ? 'bg-ok/10 text-ok' : 'bg-bld-light text-ink')}>{t.name}</button>)}
              {list.length > 3 && <p className="text-[11px] text-slate">+{list.length - 3} more</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
