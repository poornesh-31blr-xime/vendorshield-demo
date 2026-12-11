import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Cpu, Send, ArrowLeft, RotateCcw } from 'lucide-react'
import { useStore } from '../lib/store'
import { buildChecks, computeRisk, approvalChain, CATEGORIES } from '../lib/engine'
import { ChecksList, CrossMatch, RiskPanel, CategoryControls } from '../components/panels'
import { PageHeader } from '../components/ui'
import AIPanel from '../components/AIPanel'

export default function Verify() {
  const { id } = useParams()
  const { getVendor, saveVendor, loading, user } = useStore()
  const nav = useNavigate()
  const v = getVendor(id)
  const [i, setI] = useState(-1)
  const [run, setRun] = useState(0)
  const started = useRef(false)

  const checks = useMemo(() => {
    if (!v) return []
    if (v.checks?.length) return v.checks
    const profile = v.scenario === 'risky' ? {
      bankName: 'SAHYOG ENTERPRISES',
      bank: { status: 'warn', detail: '₹1 penny-drop successful. Beneficiary name "SAHYOG ENTERPRISES" (a proprietorship), not the company. Name match 50%. Possible routing of payments to a related party.' },
      courts: { status: 'fail', detail: '2 FIRs (2025) under BNS s.351 (criminal intimidation) against agents of the company, Pimpri-Chinchwad police. Charge-sheet filed in 1 case.' },
      defaulter: { status: 'warn', detail: 'Director Mahesh Gaikwad was a director of Unnati Collections Pvt Ltd, which appears on a CIBIL suit-filed list (2022, ₹48 lakh).' },
      news: { status: 'fail', detail: 'Regional news (Sep 2026): borrower family in Pimpri alleges harassment by Sahyog agents; complaint filed with RBI Ombudsman.' },
    } : {
      bankName: 'M/S ' + v.legalName.toUpperCase(),
      ...(v.category === 'RECOVERY' ? { news: { status: 'warn', detail: '1 social media post (Oct 2026) alleging rude recovery call. Low reach, no regulator action.' } } : {}),
    }
    return buildChecks(v, profile)
  }, [v?.id, v?.checks?.length])

  useEffect(() => {
    if (loading || !v || started.current) return
    started.current = true
    setI(0)
  }, [loading, v])
  useEffect(() => {
    if (i < 0 || i >= checks.length) return
    const t = setTimeout(() => setI(i + 1), 650 + Math.random() * 500)
    return () => clearTimeout(t)
  }, [i, checks.length, run])

  if (loading) return <div className="text-slate-500">Loading…</div>
  if (!v) return <div>Vendor not found.</div>
  const finished = i >= checks.length
  const states = checks.map((c, k) => (k < i ? c.status : k === i ? 'running' : 'pending'))
  const live = { ...v, checks }
  const risk = finished ? computeRisk(v, checks) : null
  const issues = checks.filter((c) => c.status !== 'pass').length

  const sendToApproval = async () => {
    const now = new Date().toISOString()
    const chain = approvalChain(v).map((c) => ({ ...c, decision: 'Pending', at: null, comment: '' }))
    await saveVendor({
      ...v, checks, risk, approvals: chain, status: 'Pending approval', docs: (v.docs || []).map((d) => ({ ...d, verified: true })),
      audit: [...(v.audit || []),
        { at: now, actor: 'VendorShield Engine', role: 'System', action: `10 automated checks completed (${issues} flagged). Risk score ${risk.overall} (${risk.tier}).` },
        { at: now, actor: user?.person, role: user?.role, action: `Sent to approval workflow: ${chain.map((c) => c.role).join(' → ')}` }],
    })
    nav(`/app/vendors/${v.id}?tab=approvals`)
  }

  return (
    <div>
      <Link to={`/app/vendors/${v.id}`} className="text-sm text-slate-500 flex items-center gap-1 mb-3"><ArrowLeft className="w-4 h-4" />Back to vendor</Link>
      <PageHeader title="Verification engine" subtitle={`${v.legalName} · ${CATEGORIES[v.category].label} · GSTIN ${v.gstin}`}
        actions={finished && <button className="btn-ghost" onClick={() => { setI(0); setRun(run + 1) }}><RotateCcw className="w-4 h-4" />Re-run</button>} />

      <div className="grid xl:grid-cols-3 gap-6">
        <div className="card p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-bold flex items-center gap-2"><Cpu className="w-5 h-5 text-brand-600" />Automated checks</h2>
            <span className="text-sm font-semibold text-slate-600">{Math.min(i, checks.length)} / {checks.length} complete</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 mb-4"><div className="h-2 rounded-full bg-brand-600 transition-all duration-500" style={{ width: `${(Math.min(i, checks.length) / checks.length) * 100}%` }} /></div>
          <ChecksList checks={checks} states={states} />
        </div>
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-3">Identity cross-match</h2>
            {finished ? <CrossMatch v={live} /> : <div className="text-sm text-slate-400 pulse-soft">Waiting for PAN and bank results…</div>}
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-1">Time saved</h2>
            <p className="text-sm text-slate-600">Manual process: ~6 analyst-hours across 8 portals. VendorShield: <b>{finished ? '11 seconds' : 'running…'}</b>, at about ₹1 to ₹3 per API check.</p>
          </div>
        </div>
      </div>

      {finished && (
        <>
          <div className="card p-6 mt-6">
            <h2 className="text-lg font-bold mb-4">Risk score</h2>
            <RiskPanel v={{ ...v, risk }} />
          </div>
          <div className="mt-6"><AIPanel v={{ ...v, checks, risk }} /></div>
          {v.reqs && Object.keys(v.reqs).length > 0 && (
            <div className="card p-6 mt-6"><h2 className="text-lg font-bold mb-4">{CATEGORIES[v.category].label} controls</h2><CategoryControls v={v} /></div>
          )}
          {v.status === 'Verification' && (
            <div className="card p-6 mt-6 flex flex-wrap items-center justify-between gap-4 bg-brand-50 border-brand-200">
              <div><div className="font-bold text-brand-900">Ready for maker-checker approval</div><div className="text-sm text-brand-800">Route: {approvalChain(v).map((c) => c.role).join(' → ')}{(CATEGORIES[v.category].material || v.material) && ' (material outsourcing: Board committee required)'}</div></div>
              <button className="btn-primary text-base px-5 py-3" onClick={sendToApproval}><Send className="w-4 h-4" />Send to approval workflow</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
