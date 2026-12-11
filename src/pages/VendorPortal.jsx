import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate, Navigate, useSearchParams } from 'react-router-dom'
import { ShieldCheck, Home, FileText, FolderOpen, MessageSquare, User, LogOut, CheckCircle2, Circle, AlertTriangle, Plus, Eye, Upload, Building2, Clock, ArrowRight } from 'lucide-react'
import { useStore } from '../lib/store'
import { CATEGORIES, DOCS_BY_CATEGORY } from '../lib/engine'
import { CLIENT } from '../lib/seed'
import { hashPw } from '../lib/auth'
import { Badge, Modal, Stat, StatusBadge } from '../components/ui'
import { RequestThread, NewRequestModal, REQ_STATUS, typeLabel } from '../components/Requests'
import { fmtDate, fmtDateTime, daysUntil } from '../lib/format'
import Onboard from './Onboard'

const useMe = () => { const { vendorUser, getVendor } = useStore(); return getVendor(vendorUser) }

function AuthShell({ title, sub, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-emerald-900 via-teal-900 to-ink-900 text-white p-12">
        <div className="flex items-center gap-3"><ShieldCheck className="w-10 h-10 text-emerald-300" /><span className="text-2xl font-extrabold">VendorShield <span className="font-medium text-emerald-300">for Vendors</span></span></div>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight">Get onboarded by banks and NBFCs in days, not weeks.</h1>
          <ul className="mt-8 space-y-3 text-lg text-slate-200">{['One profile, reusable across lenders', 'Track your application and approvals live', 'Renew certificates and raise requests in one place', 'Get paid faster with fewer document chases'].map((t) => <li key={t} className="flex gap-3"><CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />{t}</li>)}</ul>
        </div>
        <div className="text-sm text-slate-400">Free for vendors · Data stored in India · DPDP Act 2023</div>
      </div>
      <div className="flex items-center justify-center p-8 bg-white"><div className="w-full max-w-md"><h2 className="text-3xl font-bold text-slate-900">{title}</h2><p className="text-slate-500 mt-2">{sub}</p><div className="mt-8">{children}</div></div></div>
    </div>
  )
}

export function VendorLogin() {
  const { vendors, setVendorUser } = useStore()
  const nav = useNavigate()
  const [email, setEmail] = useState('ops@trinetrarecovery.example')
  const [pw, setPw] = useState('demo1234')
  const [err, setErr] = useState('')
  const go = (e) => {
    e.preventDefault()
    const v = vendors.find((x) => x.account?.email?.toLowerCase() === email.trim().toLowerCase())
    if (!v || v.account.pw !== hashPw(pw)) return setErr('Email or password is incorrect.')
    setVendorUser(v.id); nav('/vendor')
  }
  return (
    <AuthShell title="Vendor sign in" sub="Sign in to manage your onboarding, documents and requests.">
      <form onSubmit={go} className="space-y-4">
        <div><label className="label">Email</label><input className="input py-3 text-base" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label">Password</label><input type="password" className="input py-3 text-base" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
        {err && <div className="text-sm text-rose-600">{err}</div>}
        <button className="btn-success w-full justify-center py-3 text-base">Sign in</button>
        <div className="text-sm text-center text-slate-600">New vendor? <Link to="/vendor/signup" className="text-emerald-700 font-semibold">Create an account</Link></div>
        <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">Demo accounts (password <b>demo1234</b>): ops@trinetrarecovery.example (active recovery agency), compliance@nimbusdatacloud.example (cloud vendor), karan@payrail.example (under verification).</div>
        <div className="text-xs text-center"><Link to="/" className="text-slate-500">Lender / bank staff sign in →</Link></div>
      </form>
    </AuthShell>
  )
}

export function VendorSignup() {
  const { vendors, saveVendor, nextId, setVendorUser } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ legalName: '', category: 'RECOVERY', city: '', name: '', email: '', mobile: '', pw: '', lender: CLIENT.name, agree: false })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const sample = () => setF({ legalName: 'Shakti Field Services Pvt Ltd', category: 'FI', city: 'Nashik', name: 'Vivek Deshmukh', email: `vivek${Math.floor(Math.random() * 900 + 100)}@shaktifield.example`, mobile: '98220 41177', pw: 'demo1234', lender: CLIENT.name, agree: true })
  const submit = async (e) => {
    e.preventDefault()
    if (vendors.some((v) => v.account?.email?.toLowerCase() === f.email.toLowerCase())) return setErr('An account with this email already exists.')
    if (f.pw.length < 8) return setErr('Password must be at least 8 characters.')
    const now = new Date().toISOString()
    const id = nextId()
    await saveVendor({
      id, legalName: f.legalName, category: f.category, city: f.city, state: '', contact: f.name, email: f.email, mobile: f.mobile,
      contractValueL: 0, status: 'Draft', gstin: '', pan: '', directors: [f.name], certs: [], checks: [], risk: null, approvals: [], docs: [], requests: [], invitedAt: now,
      account: { email: f.email, name: f.name, pw: hashPw(f.pw), createdAt: now },
      audit: [{ at: now, actor: f.name, role: 'Vendor', action: `Vendor self-registered on VendorShield and applied to ${f.lender}` }],
    })
    setVendorUser(id); nav('/vendor')
  }
  return (
    <AuthShell title="Create vendor account" sub="Register once, then apply to lenders on VendorShield.">
      <form onSubmit={submit} className="space-y-3">
        <button type="button" onClick={sample} className="btn-ghost text-xs">Fill with sample data</button>
        <div><label className="label">Company legal name</label><input required className="input" value={f.legalName} onChange={set('legalName')} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Service category</label><select className="input" value={f.category} onChange={set('category')}>{Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select></div>
          <div><label className="label">City</label><input required className="input" value={f.city} onChange={set('city')} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Your name</label><input required className="input" value={f.name} onChange={set('name')} /></div>
          <div><label className="label">Mobile</label><input required className="input" value={f.mobile} onChange={set('mobile')} /></div>
        </div>
        <div><label className="label">Work email</label><input required type="email" className="input" value={f.email} onChange={set('email')} /></div>
        <div><label className="label">Password (min 8 characters)</label><input required type="password" className="input" value={f.pw} onChange={set('pw')} /></div>
        <div><label className="label">Apply to lender</label><select className="input" value={f.lender} onChange={set('lender')}><option>{CLIENT.name}</option></select></div>
        <label className="flex gap-2 text-sm"><input type="checkbox" required checked={f.agree} onChange={set('agree')} />I agree to the VendorShield terms and privacy notice (DPDP Act 2023).</label>
        {err && <div className="text-sm text-rose-600">{err}</div>}
        <button className="btn-success w-full justify-center py-3 text-base">Create account</button>
        <div className="text-sm text-center text-slate-600">Already registered? <Link to="/vendor/login" className="text-emerald-700 font-semibold">Sign in</Link></div>
      </form>
    </AuthShell>
  )
}

export function VendorLayout() {
  const { vendorUser, setVendorUser, loading } = useStore()
  const me = useMe()
  const nav = useNavigate()
  if (loading) return <div className="p-10 text-slate-500">Loading…</div>
  if (!vendorUser || !me) return <Navigate to="/vendor/login" replace />
  const awaiting = (me.requests || []).filter((r) => r.status === 'Awaiting vendor').length
  const items = [['/vendor', 'Home', Home, true], ['/vendor/application', 'Application', FileText], ['/vendor/documents', 'Documents', FolderOpen], ['/vendor/requests', 'Requests', MessageSquare, false, awaiting], ['/vendor/profile', 'Company profile', User]]
  return (
    <div className="min-h-screen flex">
      <aside className="w-64 shrink-0 bg-emerald-950 text-emerald-100/80 flex flex-col">
        <div className="px-5 py-5 flex items-center gap-2.5 border-b border-white/10"><ShieldCheck className="w-8 h-8 text-emerald-400" /><div><div className="text-white font-extrabold text-lg leading-tight">VendorShield</div><div className="text-[11px] text-emerald-300">Vendor portal</div></div></div>
        <div className="px-5 py-4 border-b border-white/10"><div className="text-[11px] uppercase tracking-wider text-emerald-400/70">Company</div><div className="text-white font-semibold text-sm mt-0.5">{me.legalName}</div><div className="text-xs">{CATEGORIES[me.category].label}</div></div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {items.map(([to, l, Icon, end, badge]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-emerald-600 text-white' : 'hover:bg-white/5 hover:text-white'}`}><Icon className="w-5 h-5" />{l}{badge > 0 && <span className="ml-auto rounded-full bg-rose-500 text-white text-[11px] font-bold px-2 py-0.5">{badge}</span>}</NavLink>
          ))}
        </nav>
        <div className="px-5 py-3 border-t border-white/10 text-xs text-emerald-300/70">Customer: {CLIENT.name}</div>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8">
          <div className="text-sm text-slate-500">Vendor ID {me.id} · Status <StatusBadge status={me.status === 'Draft' ? 'Draft' : me.status} /></div>
          <div className="flex items-center gap-4"><div className="text-right"><div className="text-sm font-semibold">{me.account?.name}</div><div className="text-xs text-slate-500">{me.account?.email}</div></div>
            <button onClick={() => { setVendorUser(null); nav('/vendor/login') }} className="btn-ghost text-xs"><LogOut className="w-4 h-4" />Sign out</button></div>
        </header>
        <main className="flex-1 p-8 overflow-auto"><Outlet /></main>
      </div>
    </div>
  )
}

const STAGES = ['Registered', 'Application submitted', 'Verification', 'Approvals', 'Active']
const stageOf = (s) => ({ Draft: 0, Invited: 0, Verification: 2, 'Pending approval': 3, Active: 4, Suspended: 4, Rejected: 3 }[s] ?? 0)

export function VendorHome() {
  const me = useMe()
  const st = stageOf(me.status)
  const step = me.approvals?.findIndex((a) => a.decision === 'Pending')
  const actions = []
  if (['Draft', 'Invited'].includes(me.status)) actions.push({ t: 'Complete your onboarding application', d: 'Business details, category questions, documents and e-sign. Takes about 15 minutes.', to: '/vendor/application', cta: 'Start application' })
  ;(me.requests || []).filter((r) => r.status === 'Awaiting vendor').forEach((r) => actions.push({ t: r.subject, d: 'The lender is waiting on you. Respond within 72 hours.', to: `/vendor/requests?open=${r.id}`, cta: 'Respond', urgent: true }))
  ;(me.certs || []).filter((c) => daysUntil(c.expiry) <= 30).forEach((c) => actions.push({ t: `${c.name} ${daysUntil(c.expiry) < 0 ? 'has expired' : `expires in ${daysUntil(c.expiry)} days`}`, d: 'Upload the renewed certificate to avoid payment holds.', to: '/vendor/documents', cta: 'Upload renewal', urgent: daysUntil(c.expiry) <= 7 }))
  const open = (me.requests || []).filter((r) => !['Closed', 'Approved', 'Rejected'].includes(r.status)).length
  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome, {me.account?.name?.split(' ')[0]}</h1>
      <p className="text-slate-500 mt-1">Your relationship with {CLIENT.name}</p>
      {me.status === 'Suspended' && <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-4 text-rose-800 flex gap-3"><AlertTriangle className="w-5 h-5 shrink-0" />Your vendor account is suspended. Payments and system access are on hold until open compliance issues are resolved. Check Requests.</div>}
      <div className="card p-6 mt-6">
        <div className="text-sm font-semibold text-slate-600 mb-5">Onboarding status</div>
        <div className="flex items-start">
          {STAGES.map((s, i) => (
            <div key={s} className="flex-1 flex flex-col items-center text-center relative">
              {i > 0 && <div className={`absolute top-4 right-1/2 w-full h-1 -z-0 ${i <= st ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
              <div className={`relative z-10 w-9 h-9 rounded-full grid place-items-center ${i < st || (i === st && st === 4) ? 'bg-emerald-500 text-white' : i === st ? 'bg-amber-400 text-white' : 'bg-slate-200 text-slate-400'}`}>{i < st || (i === st && st === 4) ? <CheckCircle2 className="w-5 h-5" /> : i === st ? <Clock className="w-5 h-5" /> : <Circle className="w-4 h-4" />}</div>
              <div className={`text-sm mt-2 font-semibold ${i <= st ? 'text-slate-900' : 'text-slate-400'}`}>{s}</div>
              {i === 3 && st === 3 && step >= 0 && <div className="text-xs text-amber-600">With {me.approvals[step].role} ({step + 1}/{me.approvals.length})</div>}
              {i === 4 && me.onboardedOn && <div className="text-xs text-slate-500">since {fmtDate(me.onboardedOn)}</div>}
            </div>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-5 mt-6">
        <Stat label="Action items" value={actions.length} icon={AlertTriangle} tone={actions.length ? 'rose' : 'emerald'} />
        <Stat label="Open requests" value={open} icon={MessageSquare} />
        <Stat label="Documents on file" value={(me.docs || []).length + (me.certs || []).length} icon={FolderOpen} tone="emerald" />
      </div>
      <div className="grid xl:grid-cols-2 gap-6 mt-6">
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">What you need to do</h2>
          {actions.length === 0 && <div className="text-slate-500 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-600" />You're all caught up.</div>}
          <div className="space-y-3">{actions.map((a, i) => (
            <div key={i} className={`rounded-lg border p-4 ${a.urgent ? 'border-rose-200 bg-rose-50' : ''}`}>
              <div className="font-semibold">{a.t}</div><div className="text-sm text-slate-600 mt-1">{a.d}</div>
              <Link to={a.to} className="btn-success mt-3 text-xs">{a.cta}<ArrowRight className="w-4 h-4" /></Link>
            </div>
          ))}</div>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Recent activity</h2>
          <div className="space-y-3">{[...(me.audit || [])].reverse().slice(0, 7).map((a, i) => (
            <div key={i} className="flex gap-3 text-sm"><div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" /><div><div>{a.action}</div><div className="text-xs text-slate-500">{a.actor} · {fmtDateTime(a.at)}</div></div></div>
          ))}</div>
        </div>
      </div>
    </div>
  )
}

export function VendorApplication() {
  const me = useMe()
  return <Onboard embedded vendorId={me.id} />
}

const SAMPLES = [
  ['GST Registration Certificate', 'Form GST REG-06', [['GSTIN', '27AAKCS7731M1ZP'], ['Legal name', 'SAMPLE SERVICES PVT LTD'], ['Constitution', 'Private Limited Company'], ['Date of liability', '01/04/2018'], ['Type', 'Regular']]],
  ['PAN Card', 'Income Tax Department', [['PAN', 'AAKCS7731M'], ['Name', 'SAMPLE SERVICES PVT LTD'], ['Date of incorporation', '12/03/2018']]],
  ['Certificate of Incorporation', 'Ministry of Corporate Affairs', [['CIN', 'U74990PN2018PTC201877'], ['Company', 'Sample Services Private Limited'], ['ROC', 'Pune']]],
  ['Cancelled Cheque', 'HDFC Bank, Baner branch', [['A/c name', 'SAMPLE SERVICES PVT LTD'], ['A/c no.', '50200041887123'], ['IFSC', 'HDFC0004521'], ['Marked', 'CANCELLED']]],
  ['Audited Financials (FY 2025-26)', 'Statutory auditor: XYZ & Co.', [['Revenue', '₹12.48 Cr'], ['PAT', '₹0.94 Cr'], ['Net worth', '₹4.10 Cr'], ['Auditor opinion', 'Unqualified']]],
  ['Board Resolution', 'Certified true copy', [['Resolved', 'Authorise Mr. A to sign the outsourcing agreement'], ['Date', '05/12/2026'], ['Signed', 'Director, DIN 0xxxxx21']]],
  ['Police Verification (agents)', 'Pune City Police', [['Agents verified', '38'], ['Reference', 'PCP/VER/2026/44817'], ['Valid till', '30/11/2027']]],
  ['ISO 27001:2022 Certificate', 'Accredited certification body', [['Certificate no.', 'IN-27001-77310'], ['Scope', 'Collection operations and IT'], ['Valid till', '30/12/2029']]],
]

export function VendorDocuments() {
  const me = useMe()
  const [preview, setPreview] = useState(null)
  const [req, setReq] = useState(false)
  const required = [...DOCS_BY_CATEGORY.common, ...(DOCS_BY_CATEGORY[me.category] || [])]
  const have = new Set((me.docs || []).map((d) => d.name))
  const ver = new Set((me.docs || []).filter((d) => d.verified).map((d) => d.name))
  return (
    <div>
      <div className="flex justify-between items-end mb-6"><div><h1 className="text-2xl font-bold">Documents</h1><p className="text-slate-500">Your document vault. Encrypted and stored in India.</p></div><button className="btn-success" onClick={() => setReq(true)}><Upload className="w-4 h-4" />Upload renewal</button></div>
      <div className="grid xl:grid-cols-2 gap-6">
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b font-bold">Required for {CATEGORIES[me.category].label}</div>
          {required.map((n) => <div key={n} className="flex items-center justify-between px-6 py-3 border-b last:border-0 text-sm"><span className="flex items-center gap-2">{have.has(n) ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5 text-slate-300" />}{n}</span>{ver.has(n) ? <Badge className="bg-emerald-50 text-emerald-700">Verified</Badge> : have.has(n) ? <Badge className="bg-amber-50 text-amber-700">Under review</Badge> : <Badge className="bg-slate-100 text-slate-500">Not submitted</Badge>}</div>)}
        </div>
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b font-bold">Certificates and expiry</div>
          {(me.certs || []).length === 0 && <div className="p-6 text-sm text-slate-500">No certificates on file yet.</div>}
          {(me.certs || []).map((c) => { const d = daysUntil(c.expiry); return <div key={c.name} className="flex items-center justify-between px-6 py-3 border-b last:border-0 text-sm"><span>{c.name}<div className="text-xs text-slate-500">Valid till {fmtDate(c.expiry)}</div></span><Badge className={d < 0 ? 'bg-rose-600 text-white' : d <= 30 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-50 text-emerald-700'}>{d < 0 ? 'Expired' : `${d} days left`}</Badge></div> })}
        </div>
      </div>
      <div className="card p-6 mt-6">
        <h2 className="text-lg font-bold">Sample documents kit</h2>
        <p className="text-sm text-slate-500 mb-4">What each document should look like. Lenders reject most applications for wrong or unclear documents.</p>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">{SAMPLES.map((s) => <button key={s[0]} onClick={() => setPreview(s)} className="text-left rounded-lg border p-4 hover:bg-slate-50"><FileText className="w-6 h-6 text-emerald-600" /><div className="font-semibold mt-2 text-sm">{s[0]}</div><div className="text-xs text-slate-500 flex items-center gap-1 mt-1"><Eye className="w-3 h-3" />Preview sample</div></button>)}</div>
      </div>
      <Modal open={!!preview} onClose={() => setPreview(null)} title={`Sample: ${preview?.[0]}`}>
        {preview && <div className="rounded-lg border-2 border-dashed border-slate-300 p-6 bg-amber-50/40 relative overflow-hidden">
          <div className="absolute inset-0 grid place-items-center pointer-events-none"><span className="text-6xl font-black text-slate-200 -rotate-12">SAMPLE</span></div>
          <div className="relative"><div className="text-xs uppercase tracking-widest text-slate-500">{preview[1]}</div><div className="text-xl font-bold mt-1">{preview[0]}</div>
            <table className="w-full text-sm mt-4"><tbody>{preview[2].map(([k, v]) => <tr key={k} className="border-b"><td className="py-2 text-slate-500 w-40">{k}</td><td className="py-2 font-semibold">{v}</td></tr>)}</tbody></table>
            <div className="text-xs text-slate-500 mt-4">Tips: clear scan, all pages, name must match your GST registration exactly, self-attested by an authorised signatory.</div></div>
        </div>}
      </Modal>
      <NewRequestModal v={me} open={req} onClose={() => setReq(false)} />
    </div>
  )
}

export function VendorRequests() {
  const me = useMe()
  const [params, setParams] = useSearchParams()
  const [newOpen, setNewOpen] = useState(false)
  const openId = params.get('open')
  const sel = (me.requests || []).find((r) => r.id === openId)
  return (
    <div>
      <div className="flex justify-between items-end mb-6"><div><h1 className="text-2xl font-bold">Requests</h1><p className="text-slate-500">Raise and track requests with {CLIENT.name}</p></div><button className="btn-success" onClick={() => setNewOpen(true)}><Plus className="w-4 h-4" />Raise request</button></div>
      <div className="grid xl:grid-cols-5 gap-6">
        <div className="card overflow-hidden xl:col-span-2">
          {(me.requests || []).length === 0 && <div className="p-6 text-slate-500 text-sm">No requests yet. Use "Raise request" to update bank details, submit renewals, query invoices and more.</div>}
          {(me.requests || []).map((r) => (
            <button key={r.id} onClick={() => setParams({ open: r.id })} className={`w-full text-left px-5 py-4 border-b last:border-0 hover:bg-slate-50 ${openId === r.id ? 'bg-emerald-50' : ''}`}>
              <div className="flex items-center gap-2"><Badge className={REQ_STATUS[r.status]}>{r.status}</Badge>{r.from === 'lender' && <Badge className="bg-violet-100 text-violet-700">From lender</Badge>}</div>
              <div className="font-semibold mt-1.5">{r.subject}</div><div className="text-xs text-slate-500">{r.id} · {typeLabel(r.type)} · {fmtDate(r.createdAt)}</div>
            </button>
          ))}
        </div>
        <div className="card p-6 xl:col-span-3">{sel ? <><h2 className="text-xl font-bold">{sel.subject}</h2><div className="mt-3"><RequestThread v={me} r={sel} side="vendor" /></div></> : <div className="text-slate-500">Select a request to see the conversation.</div>}</div>
      </div>
      <NewRequestModal v={me} open={newOpen} onClose={(r) => { setNewOpen(false); if (r) setParams({ open: r.id }) }} />
    </div>
  )
}

export function VendorProfile() {
  const me = useMe()
  const f = (k, v) => <div><div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">{k}</div><div className="font-medium mt-0.5">{v || '—'}</div></div>
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Company profile</h1>
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6"><Building2 className="w-10 h-10 text-emerald-600" /><div><div className="text-xl font-bold">{me.legalName}</div><div className="text-slate-500">{CATEGORIES[me.category].label} · {me.city}</div></div></div>
        <div className="grid sm:grid-cols-3 gap-5">
          {f('GSTIN', me.gstin)}{f('PAN', me.pan)}{f('CIN / LLPIN', me.cin)}{f('Udyam', me.udyam)}{f('Bank account', me.bank)}{f('Directors / partners', me.directors?.join(', '))}{f('Primary contact', me.account?.name)}{f('Email', me.account?.email)}{f('Member since', fmtDate(me.account?.createdAt))}
        </div>
        <p className="text-sm text-slate-500 mt-6">To change bank details, directors or services, raise a request; changes are verified before they take effect.</p>
        <Link to="/vendor/requests" className="btn-ghost mt-3">Raise a change request</Link>
      </div>
    </div>
  )
}
