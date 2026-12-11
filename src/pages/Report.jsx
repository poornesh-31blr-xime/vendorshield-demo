import { useSearchParams, Link } from 'react-router-dom'
import { Printer, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { useStore } from '../lib/store'
import { CLIENT } from '../lib/seed'
import { CATEGORIES } from '../lib/engine'
import { fmtDate, fmtDateTime, inrLakh, TODAY } from '../lib/format'
import { ChecksList, RiskPanel, ApprovalTimeline, AuditTrail } from '../components/panels'

const REGS = [
  'RBI Master Direction: Outsourcing of Information Technology Services, 10 April 2023 (effective 1 October 2023)',
  'RBI Directions on Managing Risks and Code of Conduct in Outsourcing of Financial Services by NBFCs (2017)',
  'RBI instructions on engagement of recovery agents and Fair Practices Code',
  'Digital Personal Data Protection Act, 2023',
]
const CONTROLS = [
  ['Board-approved outsourcing policy in place', 'Policy v3.2 approved by Board on 18 Jul 2026'],
  ['Due diligence on every service provider before engagement', 'Automated 10-point verification with source logs, per vendor'],
  ['Material outsourcing identified and approved by Board / committee', 'Auto-flagged by category; Board step enforced in workflow'],
  ['Central inventory of all outsourcing arrangements', 'This register (live, system-generated)'],
  ['Agreements include audit, inspection rights for RBI, confidentiality, termination', 'Clause checklist captured at Compliance step'],
  ['Customer data protection and access controls', 'CISO approval mandatory for Medium/High data-access vendors'],
  ['Periodic review of service-provider performance and risk', 'Continuous daily monitoring + annual re-assessment'],
  ['Concentration risk monitored', 'Share of category spend tracked per vendor'],
  ['Grievance redressal and conduct of recovery agents', 'Complaint data linked to vendor; after-hours call alerts'],
]

export default function Report() {
  const { vendors, alerts } = useStore()
  const [params] = useSearchParams()
  const one = params.get('vendor') && vendors.find((v) => v.id === params.get('vendor'))
  const reg = vendors.filter((v) => v.status !== 'Invited')
  const material = reg.filter((v) => CATEGORIES[v.category].material || v.material)
  const open = alerts.filter((a) => a.status === 'Open')
  const H = ({ n, t }) => <h2 className="text-lg font-bold text-slate-900 mt-8 mb-3 border-b pb-2">{n}. {t}</h2>
  return (
    <div>
      <div className="no-print flex items-center justify-between mb-4">
        <div className="text-sm text-slate-500">{one ? <>Vendor inspection file · <Link to="/app/report" className="text-brand-600">view full register</Link></> : 'Generated live from the vendor register. Use Print to save as PDF.'}</div>
        <button className="btn-primary" onClick={() => window.print()}><Printer className="w-4 h-4" />Print / Save as PDF</button>
      </div>
      <div className="card print-area p-10 max-w-5xl mx-auto bg-white">
        <div className="flex items-start justify-between border-b-4 border-ink-900 pb-5">
          <div>
            <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Regulatory inspection pack</div>
            <h1 className="text-3xl font-extrabold text-slate-900 mt-1">{one ? `Vendor file: ${one.legalName}` : 'Outsourcing & Third-Party Risk Register'}</h1>
            <div className="text-slate-600 mt-2">{CLIENT.name} · {CLIENT.type} · CIN {CLIENT.cin}</div>
            <div className="text-slate-600">Position as on {fmtDate(TODAY)} · Generated {fmtDateTime(new Date())}</div>
          </div>
          <div className="text-right"><ShieldCheck className="w-10 h-10 text-brand-600 ml-auto" /><div className="text-xs text-slate-500 mt-1">VendorShield</div><div className="text-[10px] text-slate-400">Ref: VS/INSP/{TODAY.getFullYear()}/{one ? one.id : 'REG'}</div></div>
        </div>

        <H n={1} t="Regulatory framework referenced" />
        <ul className="list-disc ml-6 text-sm text-slate-700 space-y-1">{REGS.map((r) => <li key={r}>{r}</li>)}</ul>

        {one ? (
          <>
            <H n={2} t="Service provider profile" />
            <table className="w-full text-sm"><tbody>
              {[['Vendor ID', one.id], ['Category', CATEGORIES[one.category].label], ['GSTIN / PAN', `${one.gstin} / ${one.pan}`], ['CIN / LLPIN', one.cin || 'NA'], ['Directors / partners', one.directors?.join(', ')], ['Annual contract value', inrLakh(one.contractValueL)], ['Material outsourcing', CATEGORIES[one.category].material || one.material ? 'Yes' : 'No'], ['Status', one.status], ['DPDP consent', one.consent ? `${one.consent.name}, ${fmtDateTime(one.consent.at)}` : 'NA']].map(([k, v]) => (
                <tr key={k} className="border-b"><td className="py-2 pr-4 font-semibold text-slate-600 w-56">{k}</td><td className="py-2">{v}</td></tr>
              ))}
            </tbody></table>
            <H n={3} t="Due diligence results" />{one.checks?.length ? <ChecksList checks={one.checks} /> : <p className="text-sm">Not yet verified.</p>}
            <H n={4} t="Risk assessment" /><RiskPanel v={one} />
            <H n={5} t="Approvals (maker-checker)" />{one.approvals?.length ? <ApprovalTimeline approvals={one.approvals} /> : <p className="text-sm">Pending.</p>}
            <H n={6} t="Audit trail" /><AuditTrail audit={one.audit || []} />
          </>
        ) : (
          <>
            <H n={2} t="Summary" />
            <div className="grid grid-cols-4 gap-3 text-center">
              {[['Service providers', reg.length], ['Material outsourcing', material.length], ['High risk', reg.filter((v) => v.risk?.tier === 'High').length], ['Open issues', open.length]].map(([k, v]) => <div key={k} className="rounded-lg border p-4"><div className="text-3xl font-extrabold">{v}</div><div className="text-xs text-slate-500 mt-1">{k}</div></div>)}
            </div>
            <H n={3} t="Register of outsourcing arrangements" />
            <table className="w-full text-xs">
              <thead className="bg-slate-100"><tr>{['ID', 'Service provider', 'Category', 'Material', 'Risk', 'Status', 'Approved on', 'Final approver'].map((h) => <th key={h} className="text-left p-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{reg.map((v) => {
                const last = [...(v.approvals || [])].reverse().find((a) => a.decision === 'Approved')
                return <tr key={v.id} className="border-b"><td className="p-2">{v.id}</td><td className="p-2 font-medium">{v.legalName}</td><td className="p-2">{CATEGORIES[v.category].short}</td><td className="p-2">{CATEGORIES[v.category].material || v.material ? 'Yes' : 'No'}</td><td className="p-2">{v.risk ? `${v.risk.tier} (${v.risk.overall})` : '—'}</td><td className="p-2">{v.status}</td><td className="p-2">{fmtDate(v.onboardedOn)}</td><td className="p-2">{last ? last.role : '—'}</td></tr>
              })}</tbody>
            </table>
            <H n={4} t="Material outsourcing arrangements (Board oversight)" />
            <ul className="text-sm space-y-1">{material.map((v) => <li key={v.id}>• <b>{v.legalName}</b> ({CATEGORIES[v.category].label}), {inrLakh(v.contractValueL)}/yr: {v.approvals?.find((a) => a.role === 'Board')?.decision === 'Approved' ? 'approved by Board committee' : 'Board approval pending'}</li>)}</ul>
            <H n={5} t="Open issues and remediation" />
            <table className="w-full text-xs"><thead className="bg-slate-100"><tr>{['Severity', 'Vendor', 'Issue', 'Raised', 'Source'].map((h) => <th key={h} className="text-left p-2">{h}</th>)}</tr></thead>
              <tbody>{open.map((a) => <tr key={a.id} className="border-b"><td className="p-2 font-semibold">{a.severity}</td><td className="p-2">{vendors.find((v) => v.id === a.vendorId)?.legalName}</td><td className="p-2">{a.title}</td><td className="p-2">{fmtDate(a.at)}</td><td className="p-2">{a.source}</td></tr>)}</tbody></table>
            <H n={6} t="Control attestation" />
            <table className="w-full text-sm"><tbody>{CONTROLS.map(([c, e]) => <tr key={c} className="border-b"><td className="py-2 pr-3 w-6"><CheckCircle2 className="w-5 h-5 text-emerald-600" /></td><td className="py-2 pr-4 font-medium">{c}</td><td className="py-2 text-slate-600">{e}</td></tr>)}</tbody></table>
          </>
        )}
        <div className="grid grid-cols-2 gap-10 mt-14 text-sm">
          <div className="border-t pt-2">Chief Compliance Officer<br /><span className="text-slate-500">Sneha Kulkarni</span></div>
          <div className="border-t pt-2">Chief Risk Officer<br /><span className="text-slate-500">Anita Deshpande</span></div>
        </div>
        <p className="text-[10px] text-slate-400 mt-8">System-generated from VendorShield. Every record above is backed by a timestamped, immutable audit log. Demo data: all entities are fictional.</p>
      </div>
    </div>
  )
}
