import { CheckIcon, ScoreRing, Bar, TierBadge, Badge } from './ui'
import { RISK_DIMENSIONS, crossMatch, CATEGORIES, CATEGORY_REQUIREMENTS } from '../lib/engine'
import { fmtDateTime } from '../lib/format'
import { CheckCircle2, Clock, XCircle, AlertTriangle } from 'lucide-react'

export function ChecksList({ checks, states }) {
  return (
    <div className="divide-y">
      {checks.map((c, i) => {
        const st = states ? states[i] : c.status
        return (
          <div key={c.key} className={`flex items-start gap-4 py-3.5 ${st === 'running' ? 'bg-brand-50/50 -mx-4 px-4 rounded' : ''}`}>
            <CheckIcon status={st} className="w-6 h-6 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2"><span className="font-semibold text-slate-900">{c.name}</span><span className="text-xs rounded bg-slate-100 text-slate-500 px-2 py-0.5">via {c.source}</span></div>
              <div className={`text-sm mt-0.5 ${st === 'running' ? 'text-brand-600 pulse-soft' : st === 'pending' ? 'text-slate-400' : 'text-slate-600'}`}>
                {st === 'running' ? 'Querying source…' : st === 'pending' ? 'Queued' : c.detail}
              </div>
            </div>
            {st !== 'running' && st !== 'pending' && <Badge className={{ pass: 'bg-emerald-50 text-emerald-700', warn: 'bg-amber-50 text-amber-700', fail: 'bg-rose-50 text-rose-700' }[st]}>{{ pass: 'Clear', warn: 'Review', fail: 'Fail' }[st]}</Badge>}
          </div>
        )
      })}
    </div>
  )
}

export function CrossMatch({ v }) {
  const m = crossMatch(v, v.checks)
  const row = (label, val, score) => (
    <div className="flex items-center justify-between rounded-lg border px-4 py-3">
      <div><div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">{label}</div><div className="font-mono text-sm font-semibold mt-0.5">{val}</div></div>
      {score !== undefined && <Badge className={score >= 90 ? 'bg-emerald-100 text-emerald-700' : score >= 70 ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}>{score}% match</Badge>}
    </div>
  )
  return (
    <div className="space-y-2">
      {row('Legal name on GST', m.gst)}
      {row('Name on PAN (Protean)', m.pan, m.panVsGst)}
      {row('Beneficiary name (bank penny-drop)', m.bank, m.bankVsGst)}
    </div>
  )
}

export function RiskPanel({ v }) {
  if (!v.risk) return <div className="text-slate-500">Risk score will be generated after verification.</div>
  const tips = {
    financial: `Turnover ₹${v.turnoverCr} Cr, filings & GST compliance`,
    legal: 'Courts, defaulter lists, director disqualification',
    reputation: `Adverse media, ${v.complaints || 0} borrower complaints (90d)`,
    infosec: `${CATEGORIES[v.category].dataAccess} customer-data access${v.iso ? ', ISO 27001 certified' : ', no ISO 27001'}`,
    concentration: `${v.share || 0}% of category spend${CATEGORIES[v.category].material || v.material ? ', material outsourcing' : ''}`,
  }
  return (
    <div className="grid md:grid-cols-3 gap-6 items-center">
      <div className="text-center">
        <div className="inline-block"><ScoreRing score={v.risk.overall} size={150} /></div>
        <div className="mt-2"><TierBadge tier={v.risk.tier} /></div>
        {v.risk.knockout && <div className="text-xs font-semibold text-rose-600 mt-2">Knock-out rule: a mandatory check failed</div>}
        <div className="text-xs text-slate-500 mt-2">Composite inherent risk (0 = lowest, 100 = highest)</div>
      </div>
      <div className="md:col-span-2 space-y-4">
        {RISK_DIMENSIONS.map((d) => (
          <div key={d.key}>
            <div className="flex justify-between text-sm"><span className="font-semibold">{d.label} <span className="text-slate-400 font-normal">· weight {d.weight * 100}%</span></span><span className="font-bold">{v.risk.dims[d.key]}</span></div>
            <Bar value={v.risk.dims[d.key]} />
            <div className="text-xs text-slate-500 mt-1">{tips[d.key]}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CategoryControls({ v }) {
  const reqs = CATEGORY_REQUIREMENTS[v.category] || []
  if (!reqs.length || !v.reqs || !Object.keys(v.reqs).length) return null
  return (
    <div className="grid sm:grid-cols-2 gap-2">
      {reqs.map((q) => {
        const val = v.reqs[q.key]
        const ok = q.type === 'check' ? !!val : !!val
        return (
          <div key={q.key} className="flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm">
            {ok ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
            <div><div>{q.label}</div>{q.type !== 'check' && <div className="font-semibold text-slate-900">{val || 'Not provided'}</div>}</div>
          </div>
        )
      })}
    </div>
  )
}

export function ApprovalTimeline({ approvals }) {
  return (
    <ol className="relative border-l-2 border-slate-200 ml-3 space-y-6">
      {approvals.map((a, i) => {
        const Icon = a.decision === 'Approved' ? CheckCircle2 : a.decision === 'Rejected' ? XCircle : a.decision === 'Returned' ? AlertTriangle : Clock
        const color = a.decision === 'Approved' ? 'text-emerald-600 bg-emerald-50' : a.decision === 'Rejected' ? 'text-rose-600 bg-rose-50' : a.decision === 'Returned' ? 'text-amber-600 bg-amber-50' : 'text-slate-400 bg-slate-50'
        return (
          <li key={i} className="ml-6">
            <span className={`absolute -left-[15px] grid place-items-center w-7 h-7 rounded-full ${color}`}><Icon className="w-5 h-5" /></span>
            <div className="flex flex-wrap items-center gap-2"><span className="font-bold">{i + 1}. {a.role}</span><span className="text-sm text-slate-500">{a.person} · {a.title}</span></div>
            <div className="text-sm mt-1">{a.decision === 'Pending' ? <span className="text-slate-400">Awaiting decision</span> : <><b className={a.decision === 'Approved' ? 'text-emerald-700' : 'text-rose-700'}>{a.decision}</b> on {fmtDateTime(a.at)}{a.comment && <span className="text-slate-600">: "{a.comment}"</span>}</>}</div>
          </li>
        )
      })}
    </ol>
  )
}

export function AuditTrail({ audit }) {
  return (
    <table className="w-full">
      <thead className="bg-slate-50"><tr><th className="th">Timestamp (IST)</th><th className="th">Actor</th><th className="th">Role</th><th className="th">Action</th></tr></thead>
      <tbody>{[...audit].reverse().map((a, i) => (
        <tr key={i} className="border-t"><td className="td whitespace-nowrap text-slate-600">{fmtDateTime(a.at)}</td><td className="td font-medium">{a.actor}</td><td className="td"><Badge className="bg-slate-100 text-slate-600">{a.role}</Badge></td><td className="td">{a.action}</td></tr>
      ))}</tbody>
    </table>
  )
}
