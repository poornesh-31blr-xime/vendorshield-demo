import { Link, useSearchParams } from 'react-router-dom'
import { ShieldAlert, Gauge, Scale, Lock, IndianRupee, Landmark, Timer, FileWarning, KeyRound, Users, TrendingDown, AlertOctagon, CheckCircle2 } from 'lucide-react'
import { useStore } from '../lib/store'
import { CATEGORIES } from '../lib/engine'
import { TRENDS } from '../lib/seedmore'
import { Stat, PageHeader, TierBadge, CategoryBadge, Badge, StatusBadge } from '../components/ui'
import { LineChart, HBars, Donut } from '../components/charts'
import { OverviewDash } from './Dashboard'
import { inrLakh, daysUntil, fmtDate } from '../lib/format'

const VIEWS = [['overview', 'Overview', 'Vendor Manager'], ['cro', 'Risk (CRO)', 'CRO'], ['compliance', 'Compliance', 'Compliance'], ['ciso', 'InfoSec (CISO)', 'CISO'], ['procurement', 'Procurement', 'Procurement'], ['board', 'Board', 'Board']]

export default function Dashboard() {
  const { user } = useStore()
  const [params, setParams] = useSearchParams()
  const def = VIEWS.find((v) => v[2] === user?.role)?.[0] || 'overview'
  const view = params.get('view') || def
  return (
    <div>
      <div className="flex flex-wrap gap-1 mb-6 bg-white border rounded-xl p-1 w-fit">
        {VIEWS.map(([k, l]) => <button key={k} onClick={() => setParams({ view: k })} className={`px-4 py-2 rounded-lg text-sm font-semibold ${view === k ? 'bg-ink-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{l}</button>)}
      </div>
      {view === 'overview' && <OverviewDash />}
      {view === 'cro' && <CRO />}
      {view === 'compliance' && <Compliance />}
      {view === 'ciso' && <CISO />}
      {view === 'procurement' && <Procurement />}
      {view === 'board' && <Board />}
    </div>
  )
}

const Card = ({ title, sub, children, className = '' }) => <div className={`card p-6 ${className}`}><div className="flex items-baseline justify-between mb-4"><h2 className="text-lg font-bold">{title}</h2>{sub && <span className="text-xs text-slate-500">{sub}</span>}</div>{children}</div>
const scoredOf = (vs) => vs.filter((v) => v.risk)

function CRO() {
  const { vendors, alerts } = useStore()
  const s = scoredOf(vendors)
  const tiers = ['High', 'Medium', 'Low'].map((t) => ({ label: t, value: s.filter((v) => v.risk.tier === t).length, color: { High: '#e11d48', Medium: '#f59e0b', Low: '#10b981' }[t] }))
  const top = [...s].sort((a, b) => b.risk.overall - a.risk.overall).slice(0, 8)
  const byCat = Object.keys(CATEGORIES).map((c) => { const l = s.filter((v) => v.category === c); return { label: CATEGORIES[c].label, value: l.length ? Math.round(l.reduce((x, v) => x + v.risk.overall, 0) / l.length) : 0, color: 'bg-rose-400' } }).sort((a, b) => b.value - a.value)
  const exposure = s.filter((v) => v.risk.tier === 'High').reduce((x, v) => x + v.contractValueL, 0)
  return (
    <div>
      <PageHeader title="Risk overview" subtitle="Chief Risk Officer · portfolio-level third-party risk against appetite" />
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        <Stat label="Portfolio risk score" value={Math.round(s.reduce((x, v) => x + v.risk.overall, 0) / s.length)} sub="Appetite: below 35" icon={Gauge} />
        <Stat label="High-risk vendors" value={tiers[0].value} sub={`${inrLakh(exposure)} annual exposure`} icon={ShieldAlert} tone="rose" />
        <Stat label="Critical alerts open" value={alerts.filter((a) => a.status === 'Open' && a.severity === 'Critical').length} sub="Need CRO sign-off" icon={AlertOctagon} tone="rose" />
        <Stat label="Material outsourcing" value={vendors.filter((v) => v.status !== 'Invited' && (CATEGORIES[v.category].material || v.material)).length} sub="Board-reported arrangements" icon={Landmark} tone="amber" />
      </div>
      <div className="grid xl:grid-cols-3 gap-6 mt-6">
        <Card title="Risk tier mix" sub={`${s.length} scored vendors`}><Donut parts={tiers} /></Card>
        <Card title="Average risk score trend" sub="2026, lower is better" className="xl:col-span-2"><LineChart labels={TRENDS.months} series={[{ name: 'Risk', data: TRENDS.avgRisk, color: '#e11d48' }]} /></Card>
      </div>
      <div className="grid xl:grid-cols-2 gap-6 mt-6">
        <Card title="Top risks"><table className="w-full"><tbody>{top.map((v) => <tr key={v.id} className="border-b last:border-0"><td className="py-2.5"><Link to={`/app/vendors/${v.id}?tab=ai`} className="font-semibold hover:text-brand-600">{v.legalName}</Link><div className="text-xs text-slate-500">{CATEGORIES[v.category].label}</div></td><td><TierBadge tier={v.risk.tier} /></td><td className="text-right text-xl font-extrabold">{v.risk.overall}</td></tr>)}</tbody></table></Card>
        <Card title="Average risk by category"><HBars rows={byCat} /></Card>
      </div>
    </div>
  )
}

function Compliance() {
  const { vendors } = useStore()
  const live = vendors.filter((v) => v.status !== 'Invited')
  const certs = vendors.flatMap((v) => (v.certs || []).map((c) => ({ ...c, v, d: daysUntil(c.expiry) }))).sort((a, b) => a.d - b.d)
  const expiring = certs.filter((c) => c.d <= 45)
  const consent = live.filter((v) => v.consent).length
  const reviewsDue = live.filter((v) => v.onboardedOn && new Date(v.onboardedOn) < new Date('2026-01-15')).length
  const checklist = [['Board-approved outsourcing policy', true], ['Central register of all outsourcing arrangements', true], ['Due diligence evidence for every vendor', true], ['DPDP consent and processor contracts', consent === live.length], ['Annual review of all service providers', reviewsDue === 0], ['RBI audit and inspection clause in agreements', true], ['Recovery agents trained and police-verified', expiring.every((c) => !/police|IIBF/i.test(c.name) || c.d > 0)]]
  return (
    <div>
      <PageHeader title="Compliance cockpit" subtitle="Chief Compliance Officer · RBI outsourcing obligations, evidence and renewals" />
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        <Stat label="RBI checklist" value={`${checklist.filter((c) => c[1]).length}/${checklist.length}`} sub="Controls fully evidenced" icon={Scale} tone="emerald" />
        <Stat label="Certificates expiring (45d)" value={expiring.length} sub="Police, IIBF, ISO, insurance" icon={FileWarning} tone="amber" />
        <Stat label="DPDP consent on file" value={`${Math.round((consent / live.length) * 100)}%`} sub={`${consent} of ${live.length} vendors`} icon={CheckCircle2} tone="emerald" />
        <Stat label="Annual reviews due" value={reviewsDue} sub="Onboarded > 11 months ago" icon={Timer} tone="rose" />
      </div>
      <div className="grid xl:grid-cols-2 gap-6 mt-6">
        <Card title="RBI outsourcing control checklist">{checklist.map(([c, ok]) => <div key={c} className="flex items-center justify-between py-2.5 border-b last:border-0"><span className="text-sm">{c}</span>{ok ? <Badge className="bg-emerald-100 text-emerald-700">Evidenced</Badge> : <Badge className="bg-amber-100 text-amber-700">Gaps</Badge>}</div>)}<Link to="/app/report" className="btn-primary mt-4">Open RBI inspection pack</Link></Card>
        <Card title="Renewal calendar" sub="Soonest first">{expiring.slice(0, 9).map((c, i) => <div key={i} className="flex items-center justify-between py-2 border-b last:border-0 text-sm"><div><Link to={`/app/vendors/${c.v.id}`} className="font-semibold hover:text-brand-600">{c.v.legalName}</Link><div className="text-xs text-slate-500">{c.name} · {fmtDate(c.expiry)}</div></div><Badge className={c.d < 0 ? 'bg-rose-600 text-white' : c.d <= 15 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}>{c.d < 0 ? 'Expired' : `${c.d} days`}</Badge></div>)}</Card>
      </div>
    </div>
  )
}

function CISO() {
  const { vendors } = useStore()
  const data = vendors.filter((v) => v.status !== 'Invited' && CATEGORIES[v.category].dataAccess !== 'Low')
  const noIso = data.filter((v) => !v.iso)
  const high = data.filter((v) => CATEGORIES[v.category].dataAccess === 'High')
  const mix = ['High', 'Medium', 'Low'].map((t) => ({ label: `${t} data access`, value: vendors.filter((v) => v.status !== 'Invited' && CATEGORIES[v.category].dataAccess === t).length, color: { High: '#4f46e5', Medium: '#818cf8', Low: '#c7d2fe' }[t] }))
  return (
    <div>
      <PageHeader title="InfoSec & data protection" subtitle="CISO · who touches customer data, and how well it is protected" />
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        <Stat label="Vendors with customer data" value={data.length} sub={`${high.length} with high-sensitivity access`} icon={KeyRound} />
        <Stat label="Without ISO 27001 / SOC 2" value={noIso.length} sub="Need compensating controls" icon={Lock} tone="rose" />
        <Stat label="InfoSec questionnaires" value={`${data.length - noIso.length + 3}/${data.length}`} sub="Completed this year" icon={CheckCircle2} tone="emerald" />
        <Stat label="Data hosted outside India" value="0" sub="All vendors declare India DC" icon={ShieldAlert} tone="emerald" />
      </div>
      <div className="grid xl:grid-cols-3 gap-6 mt-6">
        <Card title="Data-access mix"><Donut parts={mix} /></Card>
        <Card title="High-access vendors without certification" className="xl:col-span-2">
          <table className="w-full"><thead><tr><th className="th">Vendor</th><th className="th">Category</th><th className="th">InfoSec score</th><th className="th">Action</th></tr></thead>
            <tbody>{noIso.slice(0, 8).map((v) => <tr key={v.id} className="border-t"><td className="td"><Link to={`/app/vendors/${v.id}?tab=ai`} className="font-semibold hover:text-brand-600">{v.legalName}</Link></td><td className="td"><CategoryBadge category={v.category} /></td><td className="td font-bold">{v.risk?.dims.infosec ?? '—'}</td><td className="td text-sm text-slate-600">VPN + MFA only, quarterly access review</td></tr>)}</tbody></table>
        </Card>
      </div>
    </div>
  )
}

function Procurement() {
  const { vendors } = useStore()
  const active = vendors.filter((v) => v.status === 'Active')
  const spend = Object.keys(CATEGORIES).map((c) => ({ label: CATEGORIES[c].label, value: active.filter((v) => v.category === c).reduce((x, v) => x + v.contractValueL, 0), color: 'bg-brand-500' })).sort((a, b) => b.value - a.value)
  const total = spend.reduce((x, r) => x + r.value, 0)
  const pipeline = vendors.filter((v) => ['Invited', 'Verification', 'Pending approval'].includes(v.status))
  return (
    <div>
      <PageHeader title="Procurement & onboarding" subtitle="Procurement · spend, pipeline and onboarding speed" />
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        <Stat label="Annual vendor spend" value={inrLakh(total)} sub={`${active.length} active vendors`} icon={IndianRupee} />
        <Stat label="Onboarding time (Dec)" value={`${TRENDS.onboardingDays.at(-1)} days`} sub={`Down from ${TRENDS.onboardingDays[0]} days in Jan`} icon={TrendingDown} tone="emerald" />
        <Stat label="In pipeline" value={pipeline.length} sub="Invited, verifying or in approval" icon={Users} tone="amber" />
        <Stat label="Analyst hours saved (2026)" value="1,140" sub="~6 hrs manual checks per vendor" icon={Timer} tone="emerald" />
      </div>
      <div className="grid xl:grid-cols-2 gap-6 mt-6">
        <Card title="Average onboarding days" sub="2026, VendorShield live from May"><LineChart labels={TRENDS.months} series={[{ name: 'Days', data: TRENDS.onboardingDays, color: '#1f47f5' }]} suffix="d" /></Card>
        <Card title="Spend by category"><HBars rows={spend} format={inrLakh} /></Card>
      </div>
      <Card title="Onboarding pipeline" className="mt-6">
        <table className="w-full"><thead><tr><th className="th">Vendor</th><th className="th">Category</th><th className="th">Status</th><th className="th">Value</th></tr></thead>
          <tbody>{pipeline.map((v) => <tr key={v.id} className="border-t"><td className="td"><Link to={`/app/vendors/${v.id}`} className="font-semibold hover:text-brand-600">{v.legalName}</Link></td><td className="td"><CategoryBadge category={v.category} /></td><td className="td"><StatusBadge status={v.status} /></td><td className="td">{inrLakh(v.contractValueL)}</td></tr>)}</tbody></table>
      </Card>
    </div>
  )
}

function Board() {
  const { vendors, alerts } = useStore()
  const material = vendors.filter((v) => v.status !== 'Invited' && (CATEGORIES[v.category].material || v.material))
  const s = scoredOf(vendors)
  return (
    <div>
      <PageHeader title="Board risk committee view" subtitle="Quarterly summary of outsourcing risk for the IT Strategy / Risk Management Committee" />
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        <Stat label="Outsourcing arrangements" value={vendors.filter((v) => v.status !== 'Invited').length} icon={Users} />
        <Stat label="Material arrangements" value={material.length} sub="Need Board approval" icon={Landmark} tone="amber" />
        <Stat label="High-risk share" value={`${Math.round((s.filter((v) => v.risk.tier === 'High').length / s.length) * 100)}%`} sub="Appetite: below 10%" icon={ShieldAlert} tone="rose" />
        <Stat label="Regulatory breaches" value="0" sub={`${alerts.filter((a) => a.severity === 'Critical').length} critical issues contained`} icon={CheckCircle2} tone="emerald" />
      </div>
      <div className="grid xl:grid-cols-2 gap-6 mt-6">
        <Card title="Material outsourcing register">{material.map((v) => <div key={v.id} className="flex items-center justify-between py-2.5 border-b last:border-0"><div><Link to={`/app/vendors/${v.id}`} className="font-semibold hover:text-brand-600">{v.legalName}</Link><div className="text-xs text-slate-500">{CATEGORIES[v.category].label} · {inrLakh(v.contractValueL)}/yr</div></div><div className="flex items-center gap-2"><TierBadge tier={v.risk?.tier} />{v.approvals?.find((a) => a.role === 'Board')?.decision === 'Approved' ? <Badge className="bg-emerald-100 text-emerald-700">Board approved</Badge> : <Badge className="bg-amber-100 text-amber-700">Pending Board</Badge>}</div></div>)}</Card>
        <Card title="Alerts raised per month" sub="Continuous monitoring, 2026"><LineChart labels={TRENDS.months} series={[{ name: 'Alerts', data: TRENDS.alerts, color: '#7c3aed' }]} /></Card>
      </div>
      <Card title="Key messages for the committee" className="mt-6"><ul className="space-y-2 text-base text-slate-700"><li>• Onboarding time fell from {TRENDS.onboardingDays[0]} to {TRENDS.onboardingDays.at(-1)} days with full due-diligence evidence on every vendor.</li><li>• Two recovery agencies breached calling-hour norms in Nov to Dec; one suspended, one under remediation with call-recording audits.</li><li>• One DSA auto-suspended within hours of GST cancellation, protecting input tax credit and reputation.</li><li>• All material IT outsourcing arrangements have audit and RBI inspection rights and tested exit plans.</li></ul></Card>
    </div>
  )
}
