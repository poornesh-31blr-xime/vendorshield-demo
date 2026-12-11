import { Link } from 'react-router-dom'
import { useStore } from '../lib/store'
import { PageHeader, TierBadge, CategoryBadge, Badge } from '../components/ui'
import { ApprovalTimeline } from '../components/panels'
import DecisionBox from '../components/DecisionBox'
import { inrLakh } from '../lib/format'

export default function Approvals() {
  const { vendors, user } = useStore()
  const pending = vendors.filter((v) => v.status === 'Pending approval')
  const mine = pending.filter((v) => v.approvals.find((a) => a.decision === 'Pending')?.role === user?.role)
  const others = pending.filter((v) => !mine.includes(v))
  const Card = ({ v }) => (
    <div className="card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><Link to={`/app/vendors/${v.id}?tab=approvals`} className="text-lg font-bold hover:text-brand-600">{v.legalName}</Link><div className="flex gap-2 mt-1 items-center text-sm text-slate-500"><CategoryBadge category={v.category} /><TierBadge tier={v.risk?.tier} /><span>Score {v.risk?.overall}</span><span>· {inrLakh(v.contractValueL)}/yr</span></div></div>
        <Badge className="bg-amber-100 text-amber-700">Step {v.approvals.findIndex((a) => a.decision === 'Pending') + 1} of {v.approvals.length}</Badge>
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mt-5"><ApprovalTimeline approvals={v.approvals} /><DecisionBox v={v} /></div>
    </div>
  )
  return (
    <div>
      <PageHeader title="Approval queue" subtitle={`Maker-checker workflow · signed in as ${user?.person} (${user?.role})`} />
      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">Awaiting your decision ({mine.length})</h2>
      <div className="space-y-4">{mine.map((v) => <Card key={v.id} v={v} />)}{!mine.length && <div className="card p-6 text-slate-500">Nothing waiting on {user?.role}. Switch role from the profile menu to act as another approver.</div>}</div>
      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mt-8 mb-3">With other approvers ({others.length})</h2>
      <div className="space-y-4">{others.map((v) => <Card key={v.id} v={v} />)}</div>
    </div>
  )
}
