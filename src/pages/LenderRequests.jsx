import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../lib/store'
import { PageHeader, Badge, CategoryBadge } from '../components/ui'
import { RequestThread, REQ_STATUS, typeLabel } from '../components/Requests'
import { REQUEST_TYPES } from '../lib/auth'
import { fmtDate } from '../lib/format'

export default function LenderRequests() {
  const { vendors } = useStore()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('Active')
  const all = vendors.flatMap((v) => (v.requests || []).map((r) => ({ r, v }))).sort((a, b) => new Date(b.r.createdAt) - new Date(a.r.createdAt))
  const isOpen = (r) => !['Approved', 'Rejected', 'Closed'].includes(r.status)
  const list = all.filter(({ r }) => filter === 'All' || (filter === 'Active' ? isOpen(r) : r.status === filter))
  const sel = all.find(({ r }) => r.id === params.get('open'))
  const approver = (t) => REQUEST_TYPES.find((x) => x.key === t)?.approver || 'Compliance'
  return (
    <div>
      <PageHeader title="Vendor requests" subtitle="Requests raised by vendors from their portal, and evidence you have asked them for" />
      <div className="flex gap-2 mb-4">{['Active', 'Awaiting vendor', 'Approved', 'Closed', 'All'].map((f) => <button key={f} onClick={() => setFilter(f)} className={`btn ${filter === f ? 'bg-ink-900 text-white' : 'bg-white border text-slate-600'}`}>{f}</button>)}</div>
      <div className="grid xl:grid-cols-5 gap-6">
        <div className="card overflow-hidden xl:col-span-2">
          {list.length === 0 && <div className="p-6 text-slate-500 text-sm">No requests in this view.</div>}
          {list.map(({ r, v }) => (
            <button key={r.id} onClick={() => setParams({ open: r.id })} className={`w-full text-left px-5 py-4 border-b last:border-0 hover:bg-slate-50 ${sel?.r.id === r.id ? 'bg-brand-50' : ''}`}>
              <div className="flex items-center gap-2"><Badge className={REQ_STATUS[r.status]}>{r.status}</Badge><span className="text-xs text-slate-500">{r.from === 'lender' ? 'Raised by us' : `For ${approver(r.type)}`}</span></div>
              <div className="font-semibold mt-1.5">{r.subject}</div><div className="text-xs text-slate-500">{v.legalName} · {typeLabel(r.type)} · {fmtDate(r.createdAt)}</div>
            </button>
          ))}
        </div>
        <div className="card p-6 xl:col-span-3">
          {sel ? <>
            <div className="flex items-center gap-2 mb-1"><CategoryBadge category={sel.v.category} /><Link to={`/app/vendors/${sel.v.id}`} className="font-semibold text-brand-600">{sel.v.legalName}</Link></div>
            <h2 className="text-xl font-bold">{sel.r.subject}</h2>
            <div className="mt-3"><RequestThread v={sel.v} r={sel.r} side="lender" /></div>
          </> : <div className="text-slate-500">Select a request.</div>}
        </div>
      </div>
    </div>
  )
}
