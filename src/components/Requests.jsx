import { useState } from 'react'
import { Paperclip, Send, CheckCircle2, XCircle, Lock } from 'lucide-react'
import { Badge, Modal } from './ui'
import { fmtDateTime } from '../lib/format'
import { REQUEST_TYPES } from '../lib/auth'
import { useStore } from '../lib/store'

export const REQ_STATUS = {
  Open: 'bg-sky-100 text-sky-700', 'In review': 'bg-amber-100 text-amber-700', 'Awaiting vendor': 'bg-rose-100 text-rose-700',
  Approved: 'bg-emerald-100 text-emerald-700', Rejected: 'bg-rose-100 text-rose-700', Closed: 'bg-slate-100 text-slate-600',
}
export const typeLabel = (k) => (k === 'evidence' ? 'Evidence requested by lender' : REQUEST_TYPES.find((t) => t.key === k)?.label || k)

export function RequestThread({ v, r, side, onDone }) {
  const { saveVendor, user } = useStore()
  const [text, setText] = useState('')
  const [file, setFile] = useState('')
  const who = side === 'vendor' ? { by: v.account?.name || v.contact || 'Vendor', role: 'Vendor' } : { by: user?.person, role: user?.role }
  const closed = ['Approved', 'Rejected', 'Closed'].includes(r.status)
  const update = async (status, msg) => {
    const now = new Date().toISOString()
    const nr = { ...r, status, attachments: file ? [...(r.attachments || []), file] : r.attachments, thread: [...(r.thread || []), ...(msg || file ? [{ ...who, at: now, text: (msg || '') + (file ? ` [attached ${file}]` : '') }] : [])] }
    await saveVendor({
      ...v, requests: v.requests.map((x) => (x.id === r.id ? nr : x)),
      audit: [...(v.audit || []), { at: now, actor: who.by, role: who.role, action: `Request ${r.id} (${typeLabel(r.type)}): ${status}${msg ? ' · ' + msg.slice(0, 80) : ''}` }],
    })
    setText(''); setFile('')
    onDone?.(nr)
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2"><Badge className={REQ_STATUS[r.status]}>{r.status}</Badge><span className="text-sm text-slate-500">{r.id} · {typeLabel(r.type)} · raised {fmtDateTime(r.createdAt)}</span></div>
      <p className="mt-3 text-slate-700">{r.detail}</p>
      {r.attachments?.length > 0 && <div className="flex flex-wrap gap-2 mt-3">{r.attachments.map((a) => <span key={a} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs"><Paperclip className="w-3 h-3" />{a}</span>)}</div>}
      <div className="mt-5 space-y-3">
        {(r.thread || []).map((m, i) => (
          <div key={i} className={`rounded-lg p-3 text-sm ${m.role === 'Vendor' ? 'bg-brand-50 mr-10' : 'bg-slate-50 ml-10'}`}>
            <div className="flex justify-between text-xs text-slate-500 mb-1"><b className="text-slate-700">{m.by} · {m.role}</b><span>{fmtDateTime(m.at)}</span></div>{m.text}
          </div>
        ))}
      </div>
      {!closed ? (
        <div className="mt-5 border-t pt-4">
          <textarea className="input" rows={3} placeholder={side === 'vendor' ? 'Reply or add details for the lender' : 'Reply to the vendor'} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
            <div className="flex items-center gap-2">
              <label className="btn-ghost text-xs cursor-pointer"><Paperclip className="w-4 h-4" />Attach<input type="file" className="hidden" onChange={(e) => e.target.files[0] && setFile(e.target.files[0].name)} /></label>
              {!file && <button className="btn-ghost text-xs" onClick={() => setFile(`sample_${r.type}_evidence.pdf`)}>Attach sample</button>}
              {file && <span className="text-xs text-slate-600">{file}</span>}
            </div>
            <div className="flex gap-2">
              {side === 'vendor' ? (
                <button className="btn-primary" disabled={!text && !file} onClick={() => update(r.status === 'Awaiting vendor' ? 'In review' : r.status, text)}><Send className="w-4 h-4" />Send</button>
              ) : (
                <>
                  <button className="btn-ghost" disabled={!text} onClick={() => update('Awaiting vendor', text)}><Send className="w-4 h-4" />Ask vendor</button>
                  <button className="btn-danger" onClick={() => update('Rejected', text)}><XCircle className="w-4 h-4" />Reject</button>
                  <button className="btn-success" onClick={() => update(r.type === 'evidence' || r.type === 'invoice' || r.type === 'general' ? 'Closed' : 'Approved', text)}><CheckCircle2 className="w-4 h-4" />{r.type === 'evidence' || r.type === 'invoice' || r.type === 'general' ? 'Resolve & close' : 'Approve'}</button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : <div className="mt-5 text-sm text-slate-500 flex items-center gap-2"><Lock className="w-4 h-4" />This request is {r.status.toLowerCase()}.</div>}
    </div>
  )
}

export function NewRequestModal({ v, open, onClose }) {
  const { saveVendor } = useStore()
  const [f, setF] = useState({ type: 'renewal', subject: '', detail: '', file: '' })
  const t = REQUEST_TYPES.find((x) => x.key === f.type)
  const submit = async (e) => {
    e.preventDefault()
    const now = new Date().toISOString()
    const id = 'RQ-' + (2200 + Math.floor(Math.random() * 7000))
    const r = { id, type: f.type, subject: f.subject, detail: f.detail, status: 'Open', createdAt: now, from: 'vendor', attachments: f.file ? [f.file] : [], thread: [{ by: v.account?.name || v.contact, role: 'Vendor', at: now, text: 'Request raised.' }] }
    await saveVendor({ ...v, requests: [r, ...(v.requests || [])], audit: [...(v.audit || []), { at: now, actor: v.account?.name || v.contact, role: 'Vendor', action: `Raised request ${id}: ${t.label}` }] })
    setF({ type: 'renewal', subject: '', detail: '', file: '' }); onClose(r)
  }
  return (
    <Modal open={open} onClose={() => onClose()} title="Raise a request">
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">Request type</label><select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{REQUEST_TYPES.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</select>
          <div className="text-xs text-slate-500 mt-1">Routed to: <b>{t.approver}</b>{t.needs && <> · Attach: {t.needs}</>}</div></div>
        <div><label className="label">Subject</label><input required className="input" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
        <div><label className="label">Details</label><textarea required rows={4} className="input" value={f.detail} onChange={(e) => setF({ ...f, detail: e.target.value })} /></div>
        <div className="flex items-center gap-2">
          <label className="btn-ghost text-xs cursor-pointer"><Paperclip className="w-4 h-4" />Attach file<input type="file" className="hidden" onChange={(e) => e.target.files[0] && setF({ ...f, file: e.target.files[0].name })} /></label>
          <button type="button" className="btn-ghost text-xs" onClick={() => setF({ ...f, subject: f.subject || t.label, detail: f.detail || SAMPLE_TEXT[f.type], file: `sample_${f.type}.pdf` })}>Fill with sample</button>
          {f.file && <span className="text-xs text-slate-600">{f.file}</span>}
        </div>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => onClose()}>Cancel</button><button className="btn-primary"><Send className="w-4 h-4" />Submit request</button></div>
      </form>
    </Modal>
  )
}

const SAMPLE_TEXT = {
  bank: 'We have moved our operating account from Saraswat Co-op Bank to HDFC Bank, Baner branch (IFSC HDFC0004521). Board resolution dated 05 Dec 2026 and cancelled cheque attached.',
  renewal: 'Our ISO 27001 certificate has been renewed until 30 Dec 2029. Renewed certificate attached.',
  service: 'We would like to offer field verification services in Pune and Nashik in addition to collections. Rate card attached.',
  rate: 'Requesting a 6% revision in the per-case fee from 1 Apr 2027 due to minimum wage revision in Maharashtra.',
  invoice: 'Invoice INV/2026/1188 for ₹6,20,000 dated 05 Nov 2026 is pending beyond the 30-day payment term.',
  director: 'Mr Ajay Kulkarni (DIN 0981xxxx) has been appointed as an additional director from 01 Dec 2026. DIR-12 and KYC attached.',
  incident: 'At 14:10 IST today a laptop of a field agent was stolen in Pune. Device was encrypted and remotely wiped at 14:45. No customer data accessed as per MDM logs.',
  general: 'Please share the updated outsourcing code of conduct for FY 2027.',
}
