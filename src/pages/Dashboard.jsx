import { Link } from 'react-router-dom'
import { Building2, Timer, AlertOctagon, CalendarClock, ArrowRight, UserPlus, IndianRupee } from 'lucide-react'
import { useStore } from '../lib/store'
import { CATEGORIES } from '../lib/engine'
import { Stat, PageHeader, TierBadge, StatusBadge, CategoryBadge, Badge } from '../components/ui'
import { fmtDateTime, daysUntil, inrLakh } from '../lib/format'

const SEV = { Critical: 'bg-rose-600 text-white', High: 'bg-rose-100 text-rose-700', Medium: 'bg-amber-100 text-amber-700', Low: 'bg-slate-100 text-slate-600' }

export function OverviewDash() {
  const { vendors, alerts, user } = useStore()
  const scored = vendors.filter((v) => v.risk)
  const done = vendors.filter((v) => v.onboardingDays)
  const avgDays = (done.reduce((s, v) => s + v.onboardingDays, 0) / done.length).toFixed(1)
  const atRisk = scored.filter((v) => v.risk.tier === 'High').length
  const expiring = vendors.flatMap((v) => (v.certs || []).map((c) => ({ ...c, v }))).filter((c) => daysUntil(c.expiry) <= 30 && daysUntil(c.expiry) >= -400)
  const spend = vendors.filter((v) => v.status === 'Active').reduce((s, v) => s + v.contractValueL, 0)
  const tiers = ['High', 'Medium', 'Low']
  const cats = Object.keys(CATEGORIES)
  const cell = (c, t) => scored.filter((v) => v.category === c && v.risk.tier === t)
  const pipeline = [['Invited', 'Draft'], 'Verification', 'Pending approval', 'Active', 'Suspended'].map((s) => Array.isArray(s) ? { s: 'Invited / registered', n: vendors.filter((v) => s.includes(v.status)).length } : { s, n: vendors.filter((v) => v.status === s).length })

  return (
    <div>
      <PageHeader title={`Good evening, ${user?.person?.split(' ')[0]}`} subtitle="Your third-party risk posture across all outsourced service providers"
        actions={<Link to="/app/vendors?invite=1" className="btn-primary"><UserPlus className="w-4 h-4" />Invite vendor</Link>} />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <Stat label="Total vendors" value={vendors.length} sub={`${vendors.filter((v) => v.status === 'Active').length} active · ${inrLakh(spend)} annual spend`} icon={Building2} />
        <Stat label="Avg onboarding time" value={`${avgDays} days`} sub="Industry manual baseline: 21 to 45 days" icon={Timer} tone="emerald" />
        <Stat label="High-risk vendors" value={atRisk} sub="Need enhanced due diligence" icon={AlertOctagon} tone="rose" />
        <Stat label="Certificates expiring (30d)" value={expiring.length} sub="Police verification, ISO, IIBF, insurance" icon={CalendarClock} tone="amber" />
      </div>

      <div className="card p-5 mt-6">
        <div className="text-sm font-semibold text-slate-700 mb-3">Onboarding pipeline</div>
        <div className="grid grid-cols-5 gap-2">
          {pipeline.map((p, i) => (
            <div key={p.s} className={`rounded-lg px-4 py-3 ${['bg-slate-100', 'bg-sky-50', 'bg-amber-50', 'bg-emerald-50', 'bg-rose-50'][i]}`}>
              <div className="text-2xl font-extrabold text-slate-900">{p.n}</div><div className="text-sm text-slate-600">{p.s}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid xl:grid-cols-5 gap-6 mt-6">
        <div className="card p-6 xl:col-span-3">
          <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-bold">Risk heat-map</h2><span className="text-xs text-slate-500">Vendor category × risk tier</span></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr><th className="th">Category</th>{tiers.map((t) => <th key={t} className="th text-center">{t}</th>)}</tr></thead>
              <tbody>
                {cats.map((c) => (
                  <tr key={c} className="border-t">
                    <td className="td font-medium">{CATEGORIES[c].label}</td>
                    {tiers.map((t) => {
                      const list = cell(c, t)
                      const bg = !list.length ? 'bg-slate-50 text-slate-300' : t === 'High' ? 'bg-rose-500 text-white' : t === 'Medium' ? 'bg-amber-400 text-white' : 'bg-emerald-500 text-white'
                      return <td key={t} className="p-1"><div title={list.map((v) => v.legalName).join(', ')} className={`rounded-md h-10 grid place-items-center font-bold text-base ${bg}`}>{list.length || '·'}</div></td>
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-bold">Live alerts</h2><Link to="/app/monitoring" className="text-sm text-brand-600 font-semibold flex items-center gap-1">View all <ArrowRight className="w-4 h-4" /></Link></div>
          <div className="space-y-3">
            {alerts.filter((a) => a.status === 'Open').slice(0, 5).map((a) => (
              <Link to={`/app/vendors/${a.vendorId}`} key={a.id} className="block rounded-lg border p-3 hover:bg-slate-50">
                <div className="flex items-center gap-2"><Badge className={SEV[a.severity]}>{a.severity}</Badge><span className="font-semibold text-sm">{a.title}</span></div>
                <div className="text-xs text-slate-500 mt-1">{vendors.find((v) => v.id === a.vendorId)?.legalName} · {fmtDateTime(a.at)}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b"><h2 className="text-lg font-bold">Vendors needing attention</h2><Link to="/app/vendors" className="text-sm text-brand-600 font-semibold">All vendors →</Link></div>
        <table className="w-full">
          <thead className="bg-slate-50"><tr><th className="th">Vendor</th><th className="th">Category</th><th className="th">Status</th><th className="th">Risk</th><th className="th">Score</th></tr></thead>
          <tbody>
            {vendors.filter((v) => v.status !== 'Active' || v.risk?.tier === 'High').map((v) => (
              <tr key={v.id} className="border-t hover:bg-slate-50">
                <td className="td"><Link className="font-semibold text-slate-900 hover:text-brand-600" to={`/app/vendors/${v.id}`}>{v.legalName}</Link><div className="text-xs text-slate-500">{v.city}, {v.state}</div></td>
                <td className="td"><CategoryBadge category={v.category} /></td>
                <td className="td"><StatusBadge status={v.status} /></td>
                <td className="td"><TierBadge tier={v.risk?.tier} /></td>
                <td className="td font-bold">{v.risk?.overall ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
