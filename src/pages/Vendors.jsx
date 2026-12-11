import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, UserPlus, Copy, ExternalLink, Mail, Check } from 'lucide-react'
import { useStore } from '../lib/store'
import { CATEGORIES } from '../lib/engine'
import { PageHeader, TierBadge, StatusBadge, CategoryBadge, Modal } from '../components/ui'
import { inrLakh, fmtDate } from '../lib/format'

export default function Vendors() {
  const { vendors } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [tier, setTier] = useState('')
  const [params, setParams] = useSearchParams()
  const [invite, setInvite] = useState(params.get('invite') === '1')
  useEffect(() => { if (params.get('invite') === '1') setInvite(true) }, [params])
  const list = vendors.filter((v) => (!q || (v.legalName + v.gstin + v.city).toLowerCase().includes(q.toLowerCase())) && (!cat || v.category === cat) && (!tier || v.risk?.tier === tier))
  return (
    <div>
      <PageHeader title="Vendor registry" subtitle={`${vendors.length} third-party service providers under management`} actions={<button className="btn-primary" onClick={() => setInvite(true)}><UserPlus className="w-4 h-4" />Invite vendor</button>} />
      <div className="card p-4 flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[240px]"><Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" /><input className="input pl-9" placeholder="Search by name, GSTIN, city" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input w-56" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select>
        <select className="input w-40" value={tier} onChange={(e) => setTier(e.target.value)}><option value="">All risk tiers</option>{['High', 'Medium', 'Low'].map((t) => <option key={t}>{t}</option>)}</select>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50"><tr><th className="th">Vendor</th><th className="th">GSTIN</th><th className="th">Category</th><th className="th">Annual value</th><th className="th">Status</th><th className="th">Risk</th><th className="th">Onboarded</th></tr></thead>
          <tbody>
            {list.map((v) => (
              <tr key={v.id} className="border-t hover:bg-slate-50">
                <td className="td"><Link className="font-semibold text-slate-900 hover:text-brand-600" to={`/app/vendors/${v.id}`}>{v.legalName}</Link><div className="text-xs text-slate-500">{v.id} · {v.city}, {v.state}</div></td>
                <td className="td font-mono text-xs">{v.gstin || '—'}</td>
                <td className="td"><CategoryBadge category={v.category} /></td>
                <td className="td">{v.contractValueL ? inrLakh(v.contractValueL) : '—'}</td>
                <td className="td"><StatusBadge status={v.status} /></td>
                <td className="td"><div className="flex items-center gap-2"><TierBadge tier={v.risk?.tier} />{v.risk && <span className="font-bold text-sm">{v.risk.overall}</span>}</div></td>
                <td className="td text-sm text-slate-600">{v.onboardedOn ? `${fmtDate(v.onboardedOn)} (${v.onboardingDays}d)` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <InviteModal open={invite} onClose={() => { setInvite(false); setParams({}) }} />
    </div>
  )
}

function InviteModal({ open, onClose }) {
  const { saveVendor, nextId, user } = useStore()
  const [f, setF] = useState({ legalName: '', category: 'RECOVERY', contact: '', email: '', contractValueL: '', city: '' })
  const [created, setCreated] = useState(null)
  const [copied, setCopied] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    const id = nextId()
    const v = {
      id, legalName: f.legalName, category: f.category, city: f.city || '—', state: '', contact: f.contact, email: f.email,
      contractValueL: +f.contractValueL || 0, status: 'Invited', gstin: '', pan: '', directors: [f.contact || 'Authorised signatory'], certs: [], checks: [], risk: null, approvals: [], docs: [],
      invitedAt: new Date().toISOString(),
      audit: [{ at: new Date().toISOString(), actor: user?.person, role: user?.role, action: `Vendor invited. Secure onboarding link sent to ${f.email}` }],
    }
    await saveVendor(v)
    setCreated(v)
  }
  const link = created ? `${window.location.origin}${window.location.pathname}#/onboard/${created.id}` : ''
  const close = () => { setCreated(null); setF({ legalName: '', category: 'RECOVERY', contact: '', email: '', contractValueL: '', city: '' }); onClose() }
  return (
    <Modal open={open} onClose={close} title={created ? 'Invitation sent' : 'Invite a new vendor'}>
      {!created ? (
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Vendor legal name</label><input required className="input" placeholder="e.g. Sahyog Recovery Services Pvt Ltd" value={f.legalName} onChange={set('legalName')} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Category</label><select className="input" value={f.category} onChange={set('category')}>{Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select></div>
            <div><label className="label">City</label><input className="input" placeholder="Mumbai" value={f.city} onChange={set('city')} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Contact person</label><input required className="input" value={f.contact} onChange={set('contact')} /></div>
            <div><label className="label">Contact email</label><input required type="email" className="input" value={f.email} onChange={set('email')} /></div>
          </div>
          <div><label className="label">Estimated annual contract value (₹ lakh)</label><input type="number" className="input" value={f.contractValueL} onChange={set('contractValueL')} /></div>
          <div className="rounded-lg bg-brand-50 p-3 text-sm text-brand-900">The vendor receives a secure link (valid 7 days) to self-onboard. The form adapts to the <b>{CATEGORIES[f.category].label}</b> category.</div>
          <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={close}>Cancel</button><button className="btn-primary"><Mail className="w-4 h-4" />Send invitation</button></div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg bg-emerald-50 p-4 text-emerald-800"><Check className="w-6 h-6" /><div>Invitation emailed to <b>{created.email}</b>. Vendor ID <b>{created.id}</b>.</div></div>
          <div><label className="label">Secure onboarding link</label>
            <div className="flex gap-2"><input readOnly className="input font-mono text-xs" value={link} /><button className="btn-ghost" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true) }}><Copy className="w-4 h-4" />{copied ? 'Copied' : 'Copy'}</button></div>
          </div>
          <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={close}>Done</button><a href={link} target="_blank" rel="noreferrer" className="btn-primary"><ExternalLink className="w-4 h-4" />Open vendor portal</a></div>
        </div>
      )}
    </Modal>
  )
}
