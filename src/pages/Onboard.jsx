import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShieldCheck, Upload, FileCheck2, Loader2, CheckCircle2, Wand2, Lock, ArrowRight, ArrowLeft } from 'lucide-react'
import { useStore } from '../lib/store'
import { CATEGORIES, CATEGORY_REQUIREMENTS, DOCS_BY_CATEGORY } from '../lib/engine'
import { CLIENT } from '../lib/seed'

const STATES = { '27': 'Maharashtra', '29': 'Karnataka', '07': 'Delhi', '09': 'Uttar Pradesh', '33': 'Tamil Nadu', '36': 'Telangana', '24': 'Gujarat', '08': 'Rajasthan', '19': 'West Bengal', '23': 'Madhya Pradesh', '06': 'Haryana', '32': 'Kerala' }
const STEPS = ['Business details', 'Category requirements', 'Documents', 'Consent & e-sign']

export default function Onboard({ embedded, vendorId }) {
  const params = useParams()
  const id = vendorId || params.id
  const { getVendor, saveVendor, loading } = useStore()
  const v = getVendor(id)
  const [step, setStep] = useState(0)
  const [f, setF] = useState({ gstin: '', pan: '', cin: '', udyam: '', address: '', state: '', turnoverCr: '', account: '', ifsc: '', bankName: '', directors: '', iso: false })
  const [req, setReq] = useState({})
  const [docs, setDocs] = useState({})
  const [fetching, setFetching] = useState(false)
  const [gstOk, setGstOk] = useState(false)
  const [consent, setConsent] = useState({ dpdp: false, rbi: false, truth: false })
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [done, setDone] = useState(false)

  if (loading) return <div className="p-10 text-slate-500">Loading…</div>
  if (!v) return <div className="p-10">Invalid or expired onboarding link.</div>
  if (!['Invited', 'Draft'].includes(v.status) && !done) return <Shell v={v} embedded={embedded}><div className="card p-10 text-center"><CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" /><h2 className="text-2xl font-bold mt-4">Already submitted</h2><p className="text-slate-500 mt-2">This onboarding application has been submitted and is under review by {CLIENT.name}.</p></div></Shell>

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const reqs = CATEGORY_REQUIREMENTS[v.category] || []
  const docList = [...DOCS_BY_CATEGORY.common, ...(DOCS_BY_CATEGORY[v.category] || [])]

  const fetchGst = () => {
    if (f.gstin.length !== 15) return
    setFetching(true)
    setTimeout(() => {
      setF((x) => ({ ...x, pan: f.gstin.slice(2, 12).toUpperCase(), state: STATES[f.gstin.slice(0, 2)] || 'Maharashtra', address: x.address || `Unit 4B, Business Park, ${v.city}` }))
      setGstOk(true); setFetching(false)
    }, 1200)
  }

  const autofill = () => {
    const gstin = '27AABCS' + (4000 + (+v.id.slice(3) % 1000)) + 'R1Z' + 'K'
    const risky = v.scenario === 'risky', clean = v.scenario === 'clean'
    const g = risky ? '27AAKCS7731M1ZP' : clean ? '29AAQCA2286H1Z4' : gstin
    setF({ gstin: g, pan: g.slice(2, 12), cin: risky ? 'U74990PN2021PTC201877' : clean ? 'U72900KA2016PTC094412' : `U74999MH2018PTC3${v.id.slice(3)}21`, udyam: risky ? 'UDYAM-MH-26-0388121' : clean ? '' : 'UDYAM-MH-26-01' + v.id.slice(3) + '7', address: risky ? 'Shop 7, Sai Complex, Pimpri, Pune 411018' : clean ? '4th Floor, Prestige Tech Park, Outer Ring Road, Bengaluru 560103' : `Office 302, Corporate Tower, ${v.city}`, state: risky ? 'Maharashtra' : clean ? 'Karnataka' : 'Maharashtra', turnoverCr: risky ? '3.2' : clean ? '64' : '12.5', account: risky ? '0912201004418' : '50200041887123', ifsc: risky ? 'SRCB0000091' : 'HDFC0001234', bankName: risky ? 'Saraswat Co-op Bank' : 'HDFC Bank', directors: risky ? 'Mahesh Gaikwad, Sunil Gaikwad' : clean ? 'Shreya Menon, Arjun Nair, Kavitha Rao' : `${v.contact || 'Rakesh Patil'}, Anjali Patil`, iso: v.category === 'IT' })
    setGstOk(true)
    const r = {}; reqs.forEach((q) => (r[q.key] = q.type === 'check' ? true : q.type === 'number' ? (risky ? '85' : '48') : q.key === 'dc' ? 'Mumbai (primary), Chennai (DR)' : q.key === 'subcontract' ? 'None' : 'IN-27001-77310'))
    if (risky) r.recording = false
    setReq(r)
    const d = {}; docList.forEach((n) => (d[n] = n.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.pdf'))
    setDocs(d)
    setConsent({ dpdp: true, rbi: true, truth: true })
  }

  const submit = async () => {
    const now = new Date().toISOString()
    const updated = {
      ...v, gstin: f.gstin.toUpperCase(), pan: f.pan.toUpperCase(), cin: f.cin || null, udyam: f.udyam || null, msme: f.udyam ? 'Small' : null,
      state: f.state, address: f.address, turnoverCr: +f.turnoverCr || 5, bank: `${f.bankName} ••••${f.account.slice(-4)}`, ifsc: f.ifsc,
      directors: f.directors.split(',').map((s) => s.trim()).filter(Boolean), iso: !!(req.iso || f.iso), share: v.scenario === 'risky' ? 12 : 10, complaints: v.scenario === 'risky' ? 6 : 0,
      entity: f.cin ? 'Private Limited' : 'Partnership Firm', paidUp: 20, since: 'Apr 2018', reqs: req,
      docs: Object.entries(docs).map(([name, file]) => ({ name, file, verified: false })),
      consent: { name: f.directors.split(',')[0]?.trim() || v.contact, at: now, ip: '49.36.112.18', method: 'Aadhaar OTP e-sign' },
      status: 'Verification', submittedAt: now,
      audit: [...(v.audit || []), { at: now, actor: f.directors.split(',')[0]?.trim() || v.contact, role: 'Vendor', action: `Application submitted with ${Object.keys(docs).length} documents. DPDP consent e-signed (Aadhaar OTP).` }],
    }
    await saveVendor(updated)
    setDone(true)
  }

  if (done) return (
    <Shell v={v} embedded={embedded}>
      <div className="card p-10 text-center">
        <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
        <h2 className="text-2xl font-bold mt-4">Application submitted</h2>
        <p className="text-slate-600 mt-2 max-w-lg mx-auto">Thank you. {CLIENT.name} is now running automated verification. You will be notified by email and SMS on each stage. Typical turnaround: <b>3 working days</b>.</p>
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          {embedded && <Link to="/vendor" className="btn-ghost text-base px-6 py-3">Track status on my dashboard</Link>}
          <Link to={`/app/vendors/${v.id}/verify`} className="btn-primary text-base px-6 py-3">Demo: switch to bank view and watch verification <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>
    </Shell>
  )

  const canNext = [
    f.gstin.length === 15 && gstOk && f.account && f.ifsc && f.directors,
    reqs.every((q) => q.type !== 'check' || !['coc', 'dpdp', 'conflict'].includes(q.key) || req[q.key]),
    docList.slice(0, 4).every((n) => docs[n]),
    consent.dpdp && consent.rbi && consent.truth && otp === '123456',
  ][step]

  return (
    <Shell v={v} onAutofill={autofill} embedded={embedded}>
      <div className="flex gap-2 mb-6">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= step ? 'bg-brand-600' : 'bg-slate-200'}`} />
            <div className={`text-sm mt-2 font-medium ${i === step ? 'text-brand-700' : 'text-slate-500'}`}>{i + 1}. {s}</div>
          </div>
        ))}
      </div>

      <div className="card p-8">
        {step === 0 && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold">Business details</h2>
            <div>
              <label className="label">GSTIN</label>
              <div className="flex gap-2">
                <input className="input font-mono uppercase" maxLength={15} placeholder="27AABCS1234R1ZK" value={f.gstin} onChange={(e) => { setF({ ...f, gstin: e.target.value.toUpperCase() }); setGstOk(false) }} />
                <button type="button" className="btn-ghost whitespace-nowrap" onClick={fetchGst} disabled={f.gstin.length !== 15 || fetching}>{fetching ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck2 className="w-4 h-4" />}Fetch from GST</button>
              </div>
              {gstOk && <div className="text-sm text-emerald-700 mt-2 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> GSTIN active. Legal name: <b>{v.legalName.toUpperCase()}</b>. Details auto-filled.</div>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">PAN</label><input className="input font-mono" value={f.pan} onChange={set('pan')} /></div>
              <div><label className="label">CIN / LLPIN (if applicable)</label><input className="input font-mono" value={f.cin} onChange={set('cin')} /></div>
              <div><label className="label">Udyam registration (if MSME)</label><input className="input font-mono" value={f.udyam} onChange={set('udyam')} /></div>
              <div><label className="label">Annual turnover (₹ Cr)</label><input type="number" className="input" value={f.turnoverCr} onChange={set('turnoverCr')} /></div>
            </div>
            <div><label className="label">Registered address</label><input className="input" value={f.address} onChange={set('address')} /></div>
            <div><label className="label">Directors / partners (comma separated)</label><input className="input" value={f.directors} onChange={set('directors')} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><label className="label">Bank account no.</label><input className="input font-mono" value={f.account} onChange={set('account')} /></div>
              <div><label className="label">IFSC</label><input className="input font-mono uppercase" value={f.ifsc} onChange={set('ifsc')} /></div>
              <div><label className="label">Bank name</label><input className="input" value={f.bankName} onChange={set('bankName')} /></div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold">{CATEGORIES[v.category].label}: specific requirements</h2>
            <p className="text-sm text-slate-500">These questions are set by {CLIENT.short}'s outsourcing policy for this vendor category.</p>
            {reqs.map((q) => q.type === 'check' ? (
              <label key={q.key} className="flex items-start gap-3 rounded-lg border p-4 cursor-pointer hover:bg-slate-50">
                <input type="checkbox" className="mt-1 w-4 h-4" checked={!!req[q.key]} onChange={(e) => setReq({ ...req, [q.key]: e.target.checked })} /><span className="text-sm">{q.label}</span>
              </label>
            ) : (
              <div key={q.key}><label className="label">{q.label}</label><input type={q.type} className="input" value={req[q.key] || ''} onChange={(e) => setReq({ ...req, [q.key]: e.target.value })} /></div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h2 className="text-xl font-bold">Upload documents</h2>
            <p className="text-sm text-slate-500">PDF or image, max 10 MB each. Files are encrypted (AES-256) and stored in India.</p>
            {docList.map((n, i) => (
              <div key={n} className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center gap-3">{docs[n] ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Upload className="w-5 h-5 text-slate-400" />}<div><div className="text-sm font-medium">{n}{i < 4 && <span className="text-rose-500"> *</span>}</div>{docs[n] && <div className="text-xs text-slate-500">{docs[n]}</div>}</div></div>
                <div className="flex gap-2">{!docs[n] && <button type="button" className="btn-ghost text-xs" onClick={() => setDocs({ ...docs, [n]: 'sample_' + n.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.pdf' })}>Use sample</button>}<label className="btn-ghost cursor-pointer text-xs">{docs[n] ? 'Replace' : 'Upload'}<input type="file" className="hidden" onChange={(e) => e.target.files[0] && setDocs({ ...docs, [n]: e.target.files[0].name })} /></label></div>
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Consent & e-sign</h2>
            <div className="rounded-lg bg-slate-50 border p-4 text-sm text-slate-700 max-h-52 overflow-auto leading-relaxed">
              <p className="font-semibold mb-2">Notice under Section 5, Digital Personal Data Protection Act, 2023</p>
              <p>{CLIENT.name} ("Data Fiduciary") will process the personal data of your directors, partners and authorised signatories (name, PAN, DIN, contact details) solely to verify your identity, assess outsourcing risk and meet obligations under the RBI Master Direction on Outsourcing of IT Services, 2023 and RBI guidelines on managing risks in outsourcing of financial services. Verification may use GSTN, MCA, Protean (NSDL), court records, sanctions lists and public media.</p>
              <p className="mt-2">Data will be retained for the contract period plus 8 years as required for regulatory inspection, then erased. You may withdraw consent, request correction or erasure, or raise a grievance with our Data Protection Officer at dpo@meridianbharat.example. Withdrawal does not affect processing already done and may end the engagement.</p>
            </div>
            {[['dpdp', 'I consent to the processing of personal data as described above (DPDP Act 2023).'], ['rbi', `I agree that ${CLIENT.short}, its auditors and the Reserve Bank of India may inspect our books, records and premises related to this engagement.`], ['truth', 'I declare that all information and documents submitted are true and complete.']].map(([k, t]) => (
              <label key={k} className="flex items-start gap-3 text-sm cursor-pointer"><input type="checkbox" className="mt-1 w-4 h-4" checked={consent[k]} onChange={(e) => setConsent({ ...consent, [k]: e.target.checked })} />{t}</label>
            ))}
            <div className="rounded-lg border p-4">
              <div className="font-semibold text-sm flex items-center gap-2"><Lock className="w-4 h-4" />Aadhaar OTP e-sign (via licensed ESP)</div>
              {!otpSent ? <button type="button" className="btn-ghost mt-3" onClick={() => setOtpSent(true)}>Send OTP to Aadhaar-linked mobile</button> : (
                <div className="mt-3 flex items-center gap-3">
                  <input className="input w-40 font-mono tracking-widest text-center text-lg" maxLength={6} placeholder="••••••" value={otp} onChange={(e) => setOtp(e.target.value)} />
                  <span className="text-xs text-slate-500">OTP sent to ••••••4821. <b>Demo OTP: 123456</b></span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-between mt-8 pt-6 border-t">
          <button className="btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft className="w-4 h-4" />Back</button>
          {step < 3 ? <button className="btn-primary" disabled={!canNext} onClick={() => setStep(step + 1)}>Continue <ArrowRight className="w-4 h-4" /></button>
            : <button className="btn-success" disabled={!canNext} onClick={submit}><CheckCircle2 className="w-4 h-4" />E-sign & submit</button>}
        </div>
      </div>
    </Shell>
  )
}

function Shell({ v, children, onAutofill, embedded }) {
  if (embedded) return (
    <div>
      <div className="flex items-start justify-between mb-6"><div><div className="text-sm text-slate-500">Onboarding application to {CLIENT.name} · {v.id}</div><h1 className="text-2xl font-bold text-slate-900">{v.legalName}</h1><div className="text-sm text-slate-500">Category: {CATEGORIES[v.category].label}</div></div>{onAutofill && <button onClick={onAutofill} className="btn-ghost text-xs"><Wand2 className="w-4 h-4" />Fill with sample data</button>}</div>
      {children}
    </div>
  )
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2"><ShieldCheck className="w-7 h-7 text-brand-600" /><span className="font-extrabold text-lg">VendorShield</span><span className="text-slate-300 mx-2">|</span><span className="text-sm text-slate-600">Vendor portal for <b>{CLIENT.name}</b></span></div>
          {onAutofill && <button onClick={onAutofill} className="btn-ghost text-xs"><Wand2 className="w-4 h-4" />Autofill demo data</button>}
        </div>
      </header>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-6"><div className="text-sm text-slate-500">Onboarding application · {v.id}</div><h1 className="text-2xl font-bold text-slate-900">{v.legalName}</h1><div className="text-sm text-slate-500">Category: {CATEGORIES[v.category].label}</div></div>
        {children}
      </div>
    </div>
  )
}
