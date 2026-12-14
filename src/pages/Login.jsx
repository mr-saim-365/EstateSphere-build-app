import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '../components/ui'
import { useBuild } from '../store'
import { Toasts } from '../components/kit'
import { findAccount } from '../data/credentials'
import { home } from '../components/Shell'

export default function Login() {
  const s = useBuild()
  const nav = useNavigate()
  const loc = useLocation()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if (!email.trim() || !pw) return setErr('Enter your email and password.')
    const a = findAccount(email, pw)
    if (!a) return setErr('That email and password do not match an account.')
    s.login({ role: a.role, id: a.id })
    const from = loc.state?.from
    const h = home(a.role)
    nav(from && (a.role === 'builder' ? !/^\/(client|site)/.test(from) : from.startsWith(h)) ? from : h, { replace: true })
  }
  return (
    <div className="min-h-screen flex flex-col bg-stone">
      <div className="flex-1 grid lg:grid-cols-2">
        <div className="hidden lg:flex relative bg-bld-dark overflow-hidden">
          <img src="/media/site/house-plaster.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-bld-dark via-bld-dark/80 to-bld-dark/10" />
          <div className="relative mt-auto w-full p-10 xl:p-12 text-white">
            <Logo light />
            <p className="mt-4 max-w-md font-display text-2xl xl:text-3xl font-semibold leading-tight">Every project, every decision, <span className="text-brass-light">on the record.</span></p>
            <p className="mt-3 max-w-md text-white/70">Builders, site teams and clients share one place for progress, budgets, selections and approvals.</p>
          </div>
        </div>
        <div className="flex items-center justify-center p-6 lg:p-10 bg-white">
          <div className="w-full max-w-md">
            <div className="lg:hidden mb-6"><Logo /></div>
            <h1 className="text-2xl xl:text-3xl font-semibold">Sign in to EstateSphere Build</h1>
            <p className="mt-2 text-slate">Project managers, site supervisors and clients all sign in here. Each person sees only what belongs to them.</p>
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <div><label htmlFor="b-em" className="label">Email</label><input id="b-em" type="email" className="field" value={email} onChange={(e) => { setEmail(e.target.value); setErr('') }} autoComplete="username" placeholder="you@example.com" /></div>
              <div><label htmlFor="b-pw" className="label">Password</label><input id="b-pw" type="password" className="field" value={pw} onChange={(e) => { setPw(e.target.value); setErr('') }} autoComplete="current-password" /></div>
              {err && <p className="text-sm text-bad" role="alert">{err}</p>}
              <button className="btn w-full bg-bld text-white hover:bg-bld-dark">Sign in</button>
              <div className="flex justify-between text-sm">
                <button type="button" onClick={() => s.toast('Ask your project manager to reset your password.')} className="text-slate hover:text-ink underline underline-offset-2">Forgot password?</button>
                <button type="button" onClick={() => s.toast('Invitations arrive by email. Open the link to set your password.')} className="text-slate hover:text-ink underline underline-offset-2">I have an invitation</button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <Toasts />
    </div>
  )
}
