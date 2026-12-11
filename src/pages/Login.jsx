import { useNavigate, Link } from 'react-router-dom'
import { ShieldCheck, Lock, CheckCircle2 } from 'lucide-react'
import { useStore } from '../lib/store'
import { CLIENT } from '../lib/seed'
import { useState } from 'react'

export default function Login() {
  const { setUser } = useStore()
  const nav = useNavigate()
  const [email, setEmail] = useState('priya.nair@meridianbharat.example')
  const [pw, setPw] = useState('demo@1234')
  const [busy, setBusy] = useState(false)
  const go = (e) => {
    e.preventDefault(); setBusy(true)
    setTimeout(() => { setUser({ role: 'Vendor Manager', person: 'Priya Nair', title: 'Head, Vendor Management' }); nav('/app') }, 700)
  }
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-ink-900 via-brand-950 to-brand-800 text-white p-12">
        <div className="flex items-center gap-3"><ShieldCheck className="w-10 h-10 text-brand-300" /><span className="text-2xl font-extrabold">VendorShield</span></div>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight">Fintechs mastered customer KYC.<br /><span className="text-brand-300">We solve vendor KYC for regulated India.</span></h1>
          <ul className="mt-8 space-y-3 text-lg text-slate-200">
            {['Onboard a vendor in 3 days, not 3 weeks', '10 automated checks: GST, PAN, MCA, courts, sanctions, media', 'Maker-checker approvals with full audit trail', 'One-click RBI inspection report'].map((t) => <li key={t} className="flex gap-3"><CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />{t}</li>)}
          </ul>
        </div>
        <div className="text-sm text-slate-400">Hosted in India (Mumbai region) · ISO 27001 aligned · DPDP Act 2023 ready</div>
      </div>
      <div className="flex items-center justify-center p-8 bg-white">
        <form onSubmit={go} className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8"><ShieldCheck className="w-8 h-8 text-brand-600" /><span className="text-xl font-extrabold">VendorShield</span></div>
          <h2 className="text-3xl font-bold text-slate-900">Sign in</h2>
          <p className="text-slate-500 mt-2">Workspace: <b>{CLIENT.name}</b></p>
          <div className="mt-8 space-y-4">
            <div><label className="label">Work email</label><input className="input py-3 text-base" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><label className="label">Password</label><input type="password" className="input py-3 text-base" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
            <button disabled={busy} className="btn-primary w-full justify-center py-3 text-base"><Lock className="w-4 h-4" />{busy ? 'Signing in…' : 'Sign in with SSO'}</button>
            <Link to="/vendor/login" className="btn-ghost w-full justify-center py-3 text-base">I'm a vendor: go to the vendor portal</Link>
            <p className="text-xs text-slate-400 text-center">Demo environment. Credentials are pre-filled; all company data is fictional.</p>
          </div>
        </form>
      </div>
    </div>
  )
}
