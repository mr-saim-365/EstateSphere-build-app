import { useEffect, useRef } from 'react'
import clsx from 'clsx'
import { X } from 'lucide-react'

export const initials = (name) => name.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

/** EstateSphere Build wordmark: same family mark as the platform, in the Build accent. */
export function Logo({ light = false, small = false }) {
  return (
    <span className={clsx('inline-flex items-center gap-2 font-display font-semibold tracking-tight', small ? 'text-lg' : 'text-xl', light ? 'text-white' : 'text-ink')}>
      <svg viewBox="0 0 32 32" className={small ? 'h-6 w-6' : 'h-7 w-7'} aria-hidden>
        <rect width="32" height="32" rx="8" fill={light ? '#fff' : '#33221A'} />
        <path d="M8 23V14l8-6 8 6v9" fill="none" stroke={light ? '#33221A' : '#E3C08A'} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M12.5 23v-5h7v5M8 23h16" fill="none" stroke="#B0512B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="whitespace-nowrap">EstateSphere <span className={clsx('font-medium', light ? 'text-brass-light' : 'text-bld')}>Build</span></span>
    </span>
  )
}

export function Icon360({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <ellipse cx="12" cy="12" rx="9.5" ry="4.2" />
      <path d="M12 3.5v4M16.5 16.6l1.8 1.6-1.8 1.6" />
      <path d="M7.5 7.8C8.6 5.1 10.2 3.5 12 3.5" />
    </svg>
  )
}

export const Avatar = ({ agent, size = 40, className }) => (
  <span className={clsx('inline-grid place-items-center rounded-full font-display font-semibold text-white shrink-0', className)}
    style={{ width: size, height: size, background: agent?.tone || '#4A3426', fontSize: size * 0.38 }} aria-hidden>
    {initials(agent?.name || '?')}
  </span>
)

export function Modal({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    setTimeout(() => ref.current?.querySelector('input,button,select,textarea')?.focus(), 30)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/50 animate-fade" onClick={onClose} />
      <div ref={ref} className={clsx('relative w-full bg-white shadow-float rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto animate-sheet sm:animate-rise', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg')}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-white px-5 sm:px-6 pt-5 pb-3">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button className="btn btn-ghost btn-sm -mr-2" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-5 sm:px-6 pb-6">{children}</div>
      </div>
    </div>
  )
}

export const Field = ({ label, error, hint, children, id }) => (
  <div>
    <label htmlFor={id} className="label">{label}</label>
    {children}
    {hint && !error && <p className="mt-1 text-xs text-slate">{hint}</p>}
    {error && <p className="mt-1 text-sm text-bad" role="alert">{error}</p>}
  </div>
)

export const AiLabel = ({ children = 'AI' }) => (
  <span className="inline-flex items-center rounded-md bg-brass/15 text-brass-dark px-1.5 h-5 text-[11px] font-bold">{children}</span>
)
