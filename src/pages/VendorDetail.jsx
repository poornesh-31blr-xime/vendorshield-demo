import { useParams, Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Cpu, FileText, CheckCircle2, Copy } from 'lucide-react'
import { useStore } from '../lib/store'
import { CATEGORIES } from '../lib/engine'
import { TierBadge, StatusBadge, CategoryBadge, Badge } from '../components/ui'
import { ChecksList, CrossMatch, RiskPanel, CategoryControls, ApprovalTimeline, AuditTrail } from '../components/panels'
import DecisionBox from '../components/DecisionBox'
import AIPanel from '../components/AIPanel'
import { fmtDate, fmtDateTime, inrLakh, daysUntil } from '../lib/format'

const TABS = [['overview', 'Overview'], ['ai', 'AI assessment'], ['verification', 'Verification'], ['risk', 'Risk'], ['approvals', 'Approvals'], ['documents', 'Documents'], ['monitoring', 'Alerts'], ['audit', 'Audit trail']]
const SEV = { Critical: 'bg-rose-600 text-white', High: 'bg-rose-100 text-rose-700', Medium: 'bg-amber-100 text-amber-700', Low: 'bg-slate-100 text-slate-600' }

export default function VendorDetail() {
  const { id } = useParams()
  const { getVendor, alerts, loading } = useStore()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'overview'
  const v = getVendor(id)
  if (loading) return <div className="text-slate-500">Loading…</div>
  if (!v) return <div>Vendor not found.</div>
  const link = `${window.location.origin}${window.location.pathname}#/onboard/${v.id}`
  const field = (k, val) => <div><div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">{k}</div><div className="font-medium mt-0.5">{val || '—'}</div></div>
  return (
    <div>
      <Link to="/app/vendors" className="text-sm text-slate-500 flex items-center gap-1 mb-3"><ArrowLeft className="w-4 h-4" />All vendors</Link>
      <div className="card p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold text-slate-900">{v.legalName}</h1><StatusBadge status={v.status} /><TierBadge tier={v.risk?.tier} /></div>
            <div className="text-slate-500 mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm"><span>{v.id}</span><span>{CATEGORIES[v.category].label}</span><span>{v.city}{v.state && `, ${v.state}`}</span>{v.gstin && <span className="font-mono">GSTIN {v.gstin}</span>}</div>
          </div>
          <div className="flex gap-2">
            {v.status === 'Invited' && <a href={link} className="btn-primary">Open vendor portal</a>}
            {v.status === 'Verification' && <Link to={`/app/vendors/${v.id}/verify`} className="btn-primary"><Cpu className="w-4 h-4" />Run verification</Link>}
            {v.checks?.length > 0 && v.status !== 'Verification' && <Link to={`/app/vendors/${v.id}/verify`} className="btn-ghost"><Cpu className="w-4 h-4" />Replay checks</Link>}
            <Link to={`/app/report?vendor=${v.id}`} className="btn-ghost"><FileText className="w-4 h-4" />Inspection file</Link>
          </div>
        </div>
        <div className="flex gap-1 mt-6 border-b -mb-6 -mx-6 px-6 overflow-x-auto">
          {TABS.map(([k, l]) => <button key={k} onClick={() => setParams({ tab: k })} className={`px-4 py-3 text-sm font-semibold border-b-2 -mb-px whitespace-nowrap ${tab === k ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{l}</button>)}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="grid xl:grid-cols-3 gap-6">
          <div className="card p-6 xl:col-span-2">
            <h2 className="text-lg font-bold mb-4">Company profile</h2>
            {v.status === 'Invited' ? (
              <div className="rounded-lg bg-slate-50 p-5 text-slate-600">Invitation sent to <b>{v.email || 'vendor contact'}</b>. Waiting for the vendor to complete self-onboarding.<div className="flex gap-2 mt-3"><input readOnly className="input font-mono text-xs" value={link} /><button className="btn-ghost" onClick={() => navigator.clipboard?.writeText(link)}><Copy className="w-4 h-4" /></button></div></div>
            ) : (
              <div className="grid sm:grid-cols-3 gap-5">
                {field('PAN', <span className="font-mono">{v.pan}</span>)}{field('CIN / LLPIN', v.cin && <span className="font-mono text-sm">{v.cin}</span>)}{field('Entity type', v.entity)}
                {field('Udyam', v.udyam ? `${v.udyam} (${v.msme})` : 'Not MSME')}{field('Turnover', v.turnoverCr && `₹${v.turnoverCr} Cr`)}{field('Bank account', v.bank)}
                {field('Directors / partners', v.directors?.join(', '))}{field('Annual contract value', v.contractValueL && inrLakh(v.contractValueL))}{field('Customer-data access', CATEGORIES[v.category].dataAccess)}
                {field('Material outsourcing', CATEGORIES[v.category].material || v.material ? 'Yes (Board approval)' : 'No')}{field('Onboarded', v.onboardedOn && `${fmtDate(v.onboardedOn)} in ${v.onboardingDays} days`)}{field('DPDP consent', v.consent && `${v.consent.name}, ${fmtDateTime(v.consent.at)}`)}
              </div>
            )}
            {v.reqs && Object.keys(v.reqs).length > 0 && <><h3 className="font-bold mt-6 mb-3">{CATEGORIES[v.category].label} controls</h3><CategoryControls v={v} /></>}
          </div>
          <div className="space-y-6">
            {v.risk && <div className="card p-6 text-center"><div className="text-sm text-slate-500">Risk score</div><div className="text-5xl font-extrabold mt-1">{v.risk.overall}</div><div className="mt-2"><TierBadge tier={v.risk.tier} /></div></div>}
            <DecisionBox v={v} />
            <div className="card p-6">
              <h2 className="font-bold mb-3">Certificates & expiries</h2>
              {(v.certs || []).length === 0 ? <div className="text-sm text-slate-500">None on file.</div> : v.certs.map((c) => {
                const d = daysUntil(c.expiry)
                return <div key={c.name} className="flex justify-between items-center py-2 border-b last:border-0 text-sm"><span>{c.name}</span><Badge className={d < 0 ? 'bg-rose-600 text-white' : d <= 30 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-50 text-emerald-700'}>{d < 0 ? 'Expired' : `${d}d left`}</Badge></div>
              })}
            </div>
          </div>
        </div>
      )}
      {tab === 'verification' && <div className="grid xl:grid-cols-3 gap-6"><div className="card p-6 xl:col-span-2">{v.checks?.length ? <ChecksList checks={v.checks} /> : <div className="text-slate-500">Verification not run yet.</div>}</div><div className="card p-6"><h2 className="font-bold mb-3">Identity cross-match</h2>{v.checks?.length ? <CrossMatch v={v} /> : '—'}</div></div>}
      {tab === 'ai' && (v.checks?.length ? <AIPanel v={v} /> : <div className="card p-6 text-slate-500">The AI assessment runs after verification.</div>)}
      {tab === 'risk' && <div className="card p-6"><RiskPanel v={v} /></div>}
      {tab === 'approvals' && <div className="grid xl:grid-cols-3 gap-6"><div className="card p-6 xl:col-span-2">{v.approvals?.length ? <ApprovalTimeline approvals={v.approvals} /> : <div className="text-slate-500">Approval workflow starts after verification.</div>}</div><div><DecisionBox v={v} /></div></div>}
      {tab === 'documents' && (
        <div className="card overflow-hidden">
          <table className="w-full"><thead className="bg-slate-50"><tr><th className="th">Document</th><th className="th">File</th><th className="th">Status</th></tr></thead>
            <tbody>{(v.docs || []).map((d) => <tr key={d.name} className="border-t"><td className="td font-medium">{d.name}</td><td className="td font-mono text-xs text-slate-500">{d.file}</td><td className="td">{d.verified ? <span className="text-emerald-700 flex items-center gap-1 text-sm"><CheckCircle2 className="w-4 h-4" />Verified (OCR + source match)</span> : <span className="text-amber-600 text-sm">Pending review</span>}</td></tr>)}</tbody>
          </table>
          {!(v.docs || []).length && <div className="p-6 text-slate-500">No documents yet.</div>}
        </div>
      )}
      {tab === 'monitoring' && (
        <div className="space-y-3">{alerts.filter((a) => a.vendorId === v.id).map((a) => (
          <div key={a.id} className="card p-4"><div className="flex items-center gap-2"><Badge className={SEV[a.severity]}>{a.severity}</Badge><span className="font-semibold">{a.title}</span><span className="ml-auto text-xs text-slate-500">{fmtDateTime(a.at)}</span></div><p className="text-sm text-slate-600 mt-2">{a.detail}</p><div className="text-xs text-slate-400 mt-1">Source: {a.source}</div></div>
        ))}{!alerts.some((a) => a.vendorId === v.id) && <div className="card p-6 text-slate-500">No alerts. Monitoring daily.</div>}</div>
      )}
      {tab === 'audit' && <div className="card overflow-hidden"><AuditTrail audit={v.audit || []} /></div>}
    </div>
  )
}
