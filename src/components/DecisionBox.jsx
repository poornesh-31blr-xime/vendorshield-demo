import { useState } from 'react'
import { CheckCircle2, XCircle, Lock } from 'lucide-react'
import { useStore } from '../lib/store'
import { applyDecision } from '../lib/actions'
import { assessVendor } from '../lib/ai'
import { Sparkles } from 'lucide-react'

export default function DecisionBox({ v }) {
  const { user, saveVendor, alerts } = useStore()
  const [comment, setComment] = useState('')
  const next = v.approvals?.find((a) => a.decision === 'Pending')
  if (!next || !['Pending approval'].includes(v.status)) return null
  const mine = next.role === user?.role
  const act = async (d) => { await saveVendor(applyDecision(v, user, d, comment)); setComment('') }
  return (
    <div className={`rounded-xl border-2 p-5 ${mine ? 'border-brand-300 bg-brand-50' : 'border-dashed border-slate-300 bg-slate-50'}`}>
      {mine ? (
        <>
          <div className="font-bold text-brand-900">Your decision is required ({next.role})</div>
          {(() => { const a = assessVendor(v, alerts); return <div className={`mt-2 flex items-center gap-2 text-sm font-semibold ${a.tone === 'red' ? 'text-rose-700' : a.tone === 'amber' ? 'text-amber-700' : 'text-emerald-700'}`}><Sparkles className="w-4 h-4" />AI recommends: {a.recommendation} ({a.flags.length} flags)</div> })()}
          <textarea className="input mt-3" rows={2} placeholder="Add a comment for the audit trail" value={comment} onChange={(e) => setComment(e.target.value)} />
          <div className="flex gap-2 mt-3">
            <button className="btn-success" onClick={() => act('Approved')}><CheckCircle2 className="w-4 h-4" />Approve</button>
            <button className="btn-danger" onClick={() => act('Rejected')}><XCircle className="w-4 h-4" />Reject</button>
          </div>
        </>
      ) : (
        <div className="flex items-start gap-3 text-sm text-slate-600"><Lock className="w-5 h-5 shrink-0" /><div>Waiting on <b>{next.role}</b> ({next.person}). You are signed in as <b>{user?.role}</b>. Maker-checker rules prevent you from approving this step. <span className="text-slate-500">Use the profile menu (top right) to switch role for the demo.</span></div></div>
      )}
    </div>
  )
}
