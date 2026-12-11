import { Link, useNavigate } from 'react-router-dom'
import { PlayCircle, RotateCcw, ShieldCheck, AlertOctagon, ArrowRight } from 'lucide-react'
import { useStore } from '../lib/store'
import { PageHeader } from '../components/ui'

const STEPS = [
  ['Dashboard tabs', 'Show Overview, then Risk (CRO), Compliance, CISO, Procurement and Board views.', '/app'],
  ['Scenario A: clean IT vendor', 'Open the vendor portal for Aadhya Cloud, Autofill, submit (OTP 123456). All checks clear; AI says Approve.', null],
  ['Scenario B: risky recovery agency', 'Open Sahyog Recovery. Checks flag a bank-name mismatch, litigation and adverse media. AI says Do not approve.', null],
  ['Maker-checker', 'Send Aadhya to approval. Switch roles from the top-right menu: Procurement, Compliance, CISO, CRO, Board.', '/app/approvals'],
  ['Vendor portal', 'Open the vendor side: sign up a new vendor, or sign in as Trinetra (ops@trinetrarecovery.example / demo1234) to answer the lender\'s evidence request.', '/vendor/login'],
  ['Requests inbox', 'Back on the lender side, review the vendor\'s reply and approve or close it.', '/app/requests'],
  ['Recovery monitor', 'Vighnaharta made 312 calls after 7 PM. Open its AI assessment, then suspend from Monitoring.', '/app/recovery'],
  ['RBI inspection pack', 'One click: register, material outsourcing, open issues, control attestation.', '/app/report'],
]

export default function DemoCenter() {
  const { getVendor, resetDemo } = useStore()
  const nav = useNavigate()
  const scen = [
    { id: 'VS-1016', icon: ShieldCheck, tone: 'border-emerald-300 bg-emerald-50', label: 'Scenario A: clean vendor', desc: 'Aadhya Cloud Technologies, IT / cloud provider, material outsourcing. Expected: all clear, AI recommends Approve, Board step added.' },
    { id: 'VS-1015', icon: AlertOctagon, tone: 'border-rose-300 bg-rose-50', label: 'Scenario B: risky recovery agency', desc: 'Sahyog Recovery Services, Pune. Expected: bank-name mismatch, criminal-intimidation FIRs, adverse news. AI recommends Do not approve.' },
  ]
  return (
    <div>
      <PageHeader title="Demo center" subtitle="Everything you need to present VendorShield in 3 minutes" actions={<button className="btn-ghost" onClick={async () => { await resetDemo(); nav('/app/demo') }}><RotateCcw className="w-4 h-4" />Reset all demo data</button>} />
      <div className="grid lg:grid-cols-2 gap-6">
        {scen.map((s) => {
          const v = getVendor(s.id)
          const invited = v?.status === 'Invited'
          return (
            <div key={s.id} className={`card p-6 border-2 ${s.tone}`}>
              <div className="flex items-center gap-2 text-lg font-bold"><s.icon className="w-6 h-6" />{s.label}</div>
              <p className="text-slate-700 mt-2">{s.desc}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {invited ? <Link to={`/onboard/${s.id}`} className="btn-primary text-base"><PlayCircle className="w-5 h-5" />Start as vendor</Link>
                  : <Link to={`/app/vendors/${s.id}?tab=ai`} className="btn-primary text-base">View result: {v?.status} <ArrowRight className="w-4 h-4" /></Link>}
                {v?.status === 'Verification' && <Link to={`/app/vendors/${s.id}/verify`} className="btn-ghost">Run verification</Link>}
              </div>
            </div>
          )
        })}
      </div>
      <div className="card p-6 mt-6">
        <h2 className="text-lg font-bold mb-4">Suggested presentation flow</h2>
        <ol className="space-y-3">{STEPS.map(([t, d, to], i) => (
          <li key={t} className="flex gap-4 items-start">
            <span className="w-8 h-8 shrink-0 rounded-full bg-ink-900 text-white grid place-items-center font-bold">{i + 1}</span>
            <div className="flex-1"><div className="font-bold">{t}</div><div className="text-slate-600">{d}</div></div>
            {to && <Link to={to} className="btn-ghost text-xs">Go</Link>}
          </li>
        ))}</ol>
      </div>
    </div>
  )
}
