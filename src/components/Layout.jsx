import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Inbox, PlayCircle, PhoneOff, LayoutDashboard, Building2, ClipboardCheck, BellRing, FileText, ShieldCheck, LogOut, Database, HardDrive, ChevronDown } from 'lucide-react'
import { useStore } from '../lib/store'
import { CLIENT } from '../lib/seed'
import { ROLES } from '../lib/engine'
import { useState } from 'react'

const nav = [
  { to: '/app/demo', label: 'Demo center', icon: PlayCircle },
  { to: '/app', label: 'Dashboards', icon: LayoutDashboard, end: true },
  { to: '/app/vendors', label: 'Vendors', icon: Building2 },
  { to: '/app/approvals', label: 'Approvals', icon: ClipboardCheck, badge: 'approvals' },
  { to: '/app/requests', label: 'Vendor requests', icon: Inbox, badge: 'requests' },
  { to: '/app/monitoring', label: 'Monitoring', icon: BellRing, badge: 'alerts' },
  { to: '/app/recovery', label: 'Recovery monitor', icon: PhoneOff },
  { to: '/app/report', label: 'RBI Inspection Report', icon: FileText },
]

export default function Layout() {
  const { user, setUser, vendors, alerts, mode, resetDemo } = useStore()
  const nav_ = useNavigate()
  const [menu, setMenu] = useState(false)
  const pendingForMe = vendors.filter((v) => v.approvals?.find((a) => a.decision === 'Pending')?.role === user?.role).length
  const openAlerts = alerts.filter((a) => a.status === 'Open').length
  const counts = { approvals: pendingForMe, alerts: openAlerts, requests: vendors.flatMap((v) => v.requests || []).filter((r) => ['Open', 'In review'].includes(r.status)).length }
  return (
    <div className="min-h-screen flex">
      <aside className="no-print w-64 shrink-0 bg-ink-900 text-slate-300 flex flex-col">
        <div className="px-5 py-5 flex items-center gap-2.5 border-b border-white/10">
          <ShieldCheck className="w-8 h-8 text-brand-400" />
          <div><div className="text-white font-extrabold text-lg leading-tight">VendorShield</div><div className="text-[11px] text-slate-400">Third-party risk, RBI-ready</div></div>
        </div>
        <div className="px-5 py-4 border-b border-white/10">
          <div className="text-[11px] uppercase tracking-wider text-slate-500">Workspace</div>
          <div className="text-white font-semibold text-sm mt-0.5">{CLIENT.name}</div>
          <div className="text-xs text-slate-400">{CLIENT.type}</div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'hover:bg-white/5 hover:text-white'}`}>
              <n.icon className="w-5 h-5" />{n.label}
              {n.badge && counts[n.badge] > 0 && <span className="ml-auto rounded-full bg-rose-500 text-white text-[11px] font-bold px-2 py-0.5">{counts[n.badge]}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="px-5 py-3 text-[11px] text-slate-500 flex items-center gap-1.5 border-t border-white/10">
          {mode === 'cloud' ? <><Database className="w-3.5 h-3.5 text-emerald-400" /> Live: Supabase (ap-south-1, Mumbai)</> : <><HardDrive className="w-3.5 h-3.5" /> Demo data (browser)</>}
        </div>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="no-print h-16 bg-white border-b flex items-center justify-between px-8">
          <div className="text-sm text-slate-500">Data hosted in India · DPDP Act 2023 compliant · RBI MD on Outsourcing of IT Services 2023</div>
          <div className="relative">
            <button onClick={() => setMenu(!menu)} className="flex items-center gap-3 rounded-lg px-2 py-1 hover:bg-slate-50">
              <div className="w-9 h-9 rounded-full bg-brand-600 text-white grid place-items-center font-bold">{user?.person?.split(' ').map((x) => x[0]).join('').slice(0, 2)}</div>
              <div className="text-left"><div className="text-sm font-semibold text-slate-900">{user?.person}</div><div className="text-xs text-slate-500">{user?.title}</div></div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
            {menu && (
              <div className="absolute right-0 mt-2 w-72 card p-2 z-40">
                <div className="px-3 py-2 text-[11px] uppercase tracking-wider text-slate-400">Switch role (maker-checker demo)</div>
                {[{ role: 'Vendor Manager', person: 'Priya Nair', title: 'Head, Vendor Management' }, ...ROLES].map((r) => (
                  <button key={r.role} onClick={() => { setUser(r); setMenu(false) }} className={`w-full text-left rounded-lg px-3 py-2 text-sm hover:bg-slate-50 ${user?.role === r.role ? 'bg-brand-50' : ''}`}>
                    <div className="font-semibold">{r.person}</div><div className="text-xs text-slate-500">{r.title}</div>
                  </button>
                ))}
                <button onClick={async () => { await resetDemo(); setMenu(false); nav_('/app') }} className="w-full text-left rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 border-t mt-1">Reset demo data</button>
                <button onClick={() => { setUser(null); nav_('/') }} className="w-full text-left rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t mt-1"><LogOut className="w-4 h-4" /> Sign out</button>
              </div>
            )}
          </div>
        </header>
        <main className="flex-1 p-8 overflow-auto"><Outlet /></main>
      </div>
    </div>
  )
}
