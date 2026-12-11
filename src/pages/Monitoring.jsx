import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Radar, Check, Ban, Mail, Zap } from 'lucide-react'
import { useStore } from '../lib/store'
import { PageHeader, Badge, Stat } from '../components/ui'
import { fmtDateTime } from '../lib/format'

const SEV = { Critical: 'bg-rose-600 text-white', High: 'bg-rose-100 text-rose-700', Medium: 'bg-amber-100 text-amber-700', Low: 'bg-slate-100 text-slate-600' }
const SAMPLE = [
  { vendorId: 'VS-1005', severity: 'High', type: 'InfoSec', title: 'Vendor domain found in credential-leak dump', detail: '3 email IDs on lakshya-bpo domain found in a public credential dump (dark-web monitor). Force password reset on lender systems; request incident report within 6 hours as per CERT-In.', source: 'Threat-intel feed' },
  { vendorId: 'VS-1004', severity: 'Medium', type: 'GST', title: 'GSTR-3B not filed for November', detail: 'Udaan DSA Network has not filed GSTR-3B for Nov 2026. ITC on commission invoices at risk.', source: 'GSTN via GSP (daily)' },
]

export default function Monitoring() {
  const { alerts, vendors, saveAlert, saveVendor, user } = useStore()
  const [filter, setFilter] = useState('Open')
  const list = alerts.filter((a) => filter === 'All' || a.status === filter).sort((a, b) => new Date(b.at) - new Date(a.at))
  const count = (s) => alerts.filter((a) => a.status === 'Open' && a.severity === s).length
  const act = async (a, kind) => {
    const now = new Date().toISOString()
    await saveAlert({ ...a, status: kind === 'ack' ? 'Acknowledged' : 'Actioned', actionedBy: user?.person, actionedAt: now, action: kind })
    const v = vendors.find((x) => x.id === a.vendorId)
    if (!v) return
    const text = { ack: `Alert acknowledged: ${a.title}`, suspend: `Vendor suspended after alert: ${a.title}. Payments and system access on hold.`, evidence: `Evidence requested from vendor for: ${a.title} (SLA 72h)` }[kind]
    const reqs = kind === 'evidence' ? [{ id: 'RQ-' + String(Date.now()).slice(-4), type: 'evidence', subject: `Evidence requested: ${a.title}`, detail: `${a.detail} Please upload supporting evidence and your remediation plan within 72 hours.`, status: 'Awaiting vendor', createdAt: now, from: 'lender', attachments: [], thread: [{ by: user?.person, role: user?.role, at: now, text: 'Raised from continuous-monitoring alert ' + a.id + '.' }] }, ...(v.requests || [])] : v.requests
    await saveVendor({ ...v, requests: reqs, status: kind === 'suspend' ? 'Suspended' : v.status, audit: [...(v.audit || []), { at: now, actor: user?.person, role: user?.role, action: text }] })
  }
  const simulate = async () => {
    const s = SAMPLE[alerts.filter((a) => a.id.startsWith('AL-9')).length % SAMPLE.length]
    await saveAlert({ ...s, id: 'AL-9' + String(Date.now()).slice(-4), at: new Date().toISOString(), status: 'Open' })
  }
  return (
    <div>
      <PageHeader title="Continuous monitoring" subtitle="Every active vendor is re-checked daily against GST, MCA, courts, sanctions, media and your own complaint data" actions={<button className="btn-ghost" onClick={simulate}><Zap className="w-4 h-4" />Simulate live alert</button>} />
      <div className="grid md:grid-cols-4 gap-5 mb-6">
        <Stat label="Critical" value={count('Critical')} tone="rose" icon={Radar} />
        <Stat label="High" value={count('High')} tone="rose" icon={Radar} />
        <Stat label="Medium" value={count('Medium')} tone="amber" icon={Radar} />
        <Stat label="Vendors monitored" value={vendors.filter((v) => ['Active', 'Suspended'].includes(v.status)).length} sub="Last sweep: today 06:00 IST" tone="emerald" icon={Radar} />
      </div>
      <div className="flex gap-2 mb-4">{['Open', 'Acknowledged', 'Actioned', 'All'].map((f) => <button key={f} onClick={() => setFilter(f)} className={`btn ${filter === f ? 'bg-ink-900 text-white' : 'bg-white border text-slate-600'}`}>{f}</button>)}</div>
      <div className="space-y-3">
        {list.map((a) => {
          const v = vendors.find((x) => x.id === a.vendorId)
          return (
            <div key={a.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2"><Badge className={SEV[a.severity]}>{a.severity}</Badge><Badge className="bg-slate-100 text-slate-600">{a.type}</Badge><span className="font-bold text-slate-900">{a.title}</span><span className="ml-auto text-xs text-slate-500">{fmtDateTime(a.at)}</span></div>
              <Link to={`/app/vendors/${a.vendorId}?tab=monitoring`} className="text-sm font-semibold text-brand-600 mt-2 inline-block">{v?.legalName}</Link>
              <p className="text-sm text-slate-600 mt-1">{a.detail}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                <span className="text-xs text-slate-400">Source: {a.source}{a.actionedBy && ` · ${a.status} by ${a.actionedBy}`}</span>
                {a.status === 'Open' && (
                  <div className="flex gap-2">
                    <button className="btn-ghost text-xs" onClick={() => act(a, 'ack')}><Check className="w-4 h-4" />Acknowledge</button>
                    <button className="btn-ghost text-xs" onClick={() => act(a, 'evidence')}><Mail className="w-4 h-4" />Request evidence</button>
                    {v?.status !== 'Suspended' && <button className="btn-danger text-xs" onClick={() => act(a, 'suspend')}><Ban className="w-4 h-4" />Suspend vendor</button>}
                  </div>
                )}
              </div>
            </div>
          )
        })}
        {!list.length && <div className="card p-6 text-slate-500">No alerts in this view.</div>}
      </div>
    </div>
  )
}
