// VendorShield core logic: categories, verification checks, risk scoring, approval chain.
// All external sources are SIMULATED for the demo. In production these map to licensed
// providers (GSP for GST, NSDL/Protean for PAN, MCA21 V3, Udyam, bank penny-drop, e-Courts, etc.).

export const CATEGORIES = {
  RECOVERY: { label: 'Recovery Agency', short: 'Recovery', dataAccess: 'High', material: false, color: 'bg-rose-100 text-rose-700' },
  DSA: { label: 'Direct Selling Agent (DSA)', short: 'DSA', dataAccess: 'Medium', material: false, color: 'bg-amber-100 text-amber-700' },
  IT: { label: 'IT / Cloud Service Provider', short: 'IT / Cloud', dataAccess: 'High', material: true, color: 'bg-indigo-100 text-indigo-700' },
  BPO: { label: 'BPO / Call Centre', short: 'BPO', dataAccess: 'High', material: false, color: 'bg-sky-100 text-sky-700' },
  BC: { label: 'Business Correspondent', short: 'BC', dataAccess: 'Medium', material: true, color: 'bg-teal-100 text-teal-700' },
  VALUER: { label: 'Valuer / Technical Agency', short: 'Valuer', dataAccess: 'Low', material: false, color: 'bg-lime-100 text-lime-700' },
  FI: { label: 'Field Investigation Agency', short: 'Field Verif.', dataAccess: 'Medium', material: false, color: 'bg-orange-100 text-orange-700' },
  LEGAL: { label: 'Legal / Advocate Firm', short: 'Legal', dataAccess: 'Medium', material: false, color: 'bg-purple-100 text-purple-700' },
  RECORDS: { label: 'Records / Print & Dispatch', short: 'Records', dataAccess: 'Medium', material: false, color: 'bg-slate-200 text-slate-700' },
}

// Category-specific extra requirements shown in the vendor smart form
export const CATEGORY_REQUIREMENTS = {
  RECOVERY: [
    { key: 'agents', label: 'Number of field recovery agents', type: 'number' },
    { key: 'police', label: 'Police verification completed for all agents', type: 'check' },
    { key: 'iibf', label: 'Agents hold IIBF Debt Recovery Agent certificate', type: 'check' },
    { key: 'coc', label: 'Accept lender Fair Practices Code & calling hours (8 AM to 7 PM)', type: 'check' },
    { key: 'recording', label: 'All recovery calls recorded and retained for 1 year', type: 'check' },
  ],
  IT: [
    { key: 'iso', label: 'ISO 27001 certificate number', type: 'text' },
    { key: 'soc2', label: 'SOC 2 Type II report available', type: 'check' },
    { key: 'dc', label: 'Data stored in India (data centre location)', type: 'text' },
    { key: 'vapt', label: 'VAPT done in last 12 months', type: 'check' },
    { key: 'subcontract', label: 'Sub-contractors used (if any)', type: 'text' },
  ],
  BPO: [
    { key: 'seats', label: 'Seats allocated to this client', type: 'number' },
    { key: 'dlp', label: 'Clean-desk & DLP controls on agent desktops', type: 'check' },
    { key: 'iso', label: 'ISO 27001 certificate number', type: 'text' },
  ],
  DSA: [
    { key: 'sourcing', label: 'Expected monthly loan sourcing (₹ Cr)', type: 'number' },
    { key: 'coc', label: 'Accept DSA Code of Conduct & no-upfront-fee undertaking', type: 'check' },
    { key: 'dpdp', label: 'Customer data will not be retained after handover', type: 'check' },
  ],
  BC: [
    { key: 'outlets', label: 'Number of BC outlets / agents', type: 'number' },
    { key: 'iibf', label: 'BC agents IIBF certified', type: 'check' },
    { key: 'cash', label: 'Cash handling insurance in place', type: 'check' },
  ],
  VALUER: [
    { key: 'iov', label: 'IBBI / IOV registration number', type: 'text' },
    { key: 'pi', label: 'Professional indemnity insurance in place', type: 'check' },
  ],
  FI: [
    { key: 'agents', label: 'Number of field verifiers', type: 'number' },
    { key: 'police', label: 'Police verification completed for all verifiers', type: 'check' },
    { key: 'geotag', label: 'Geo-tagged photo evidence for every visit', type: 'check' },
  ],
  LEGAL: [
    { key: 'bar', label: 'Bar Council enrolment number (lead advocate)', type: 'text' },
    { key: 'conflict', label: 'No conflict of interest declaration', type: 'check' },
  ],
  RECORDS: [
    { key: 'vault', label: 'Fire-proof storage facility address', type: 'text' },
    { key: 'cctv', label: '24x7 CCTV with 90-day retention', type: 'check' },
  ],
}

export const DOCS_BY_CATEGORY = {
  common: ['GST Registration Certificate', 'PAN Card', 'Certificate of Incorporation / Partnership Deed', 'Cancelled Cheque', 'Latest 2 years Audited Financials', 'Board Resolution / Authority Letter'],
  RECOVERY: ['Agent Police Verification Records', 'IIBF DRA Certificates', 'Signed Code of Conduct'],
  IT: ['ISO 27001 Certificate', 'SOC 2 Type II Report', 'Latest VAPT Report', 'BCP / DR Plan'],
  BPO: ['ISO 27001 Certificate', 'Employee Background Verification Policy'],
  DSA: ['Signed DSA Code of Conduct'],
  BC: ['IIBF BC Certificates', 'Cash-in-transit Insurance Policy'],
  VALUER: ['IOV / IBBI Registration', 'PI Insurance Policy'],
  FI: ['Verifier Police Verification Records'],
  LEGAL: ['Bar Council Enrolment Certificate'],
  RECORDS: ['Fire NOC', 'Facility Insurance Policy'],
}

export const CHECK_DEFS = [
  { key: 'gst', name: 'GSTIN status & return filing', source: 'GSTN via licensed GSP' },
  { key: 'pan', name: 'PAN validation & name', source: 'Protean (NSDL) PAN API' },
  { key: 'mca', name: 'Company master data (MCA / CIN)', source: 'MCA21 V3 company master' },
  { key: 'directors', name: 'Director KYC & disqualification', source: 'MCA21 DIN records' },
  { key: 'udyam', name: 'Udyam (MSME) registration', source: 'Udyam Registration Portal' },
  { key: 'bank', name: 'Bank account penny-drop & name match', source: 'NPCI IMPS penny-drop' },
  { key: 'courts', name: 'Litigation & court cases', source: 'e-Courts / NJDG aggregator' },
  { key: 'defaulter', name: 'Wilful defaulter & regulator lists', source: 'RBI / CIBIL suit-filed, SEBI debarred' },
  { key: 'sanctions', name: 'Sanctions & PEP screening', source: 'UN / OFAC / MHA UAPA lists' },
  { key: 'news', name: 'Adverse media scan', source: 'NLP news engine (12,000+ Indian sources)' },
]

const PASS = 'pass', WARN = 'warn', FAIL = 'fail'

// Build verification results for a vendor. `profile` lets seeded vendors have specific findings.
export function buildChecks(v, profile = {}) {
  const nameUpper = v.legalName.toUpperCase()
  const panName = profile.panName || nameUpper
  const bankName = profile.bankName || nameUpper
  const r = {
    gst: profile.gst || { status: PASS, detail: `GSTIN ${v.gstin} is ACTIVE. Regular taxpayer since ${v.since}. GSTR-1 & GSTR-3B filed for last 12 months.` },
    pan: { status: PASS, detail: `PAN ${v.pan} is VALID. Name on PAN: ${panName}. Type: ${v.pan[3] === 'C' ? 'Company' : 'Firm / LLP'}.` },
    mca: profile.mca || { status: PASS, detail: v.cin ? `CIN ${v.cin} ACTIVE. Paid-up capital ₹${v.paidUp} lakh. Last AGM & annual return filed on time.` : `Registered as ${v.entity}. Not applicable for MCA; partnership deed verified.` },
    directors: profile.directors || { status: PASS, detail: `${v.directors.length} directors / partners checked. No DIN disqualification under Sec 164(2).` },
    udyam: profile.udyam || { status: PASS, detail: v.udyam ? `Udyam ${v.udyam}. Classified as ${v.msme} enterprise.` : 'Not registered under Udyam. Not an MSME (turnover above threshold).' },
    bank: profile.bank || { status: PASS, detail: `₹1 penny-drop successful to ${v.bank}. Beneficiary name "${bankName}". Name match 100%.` },
    courts: profile.courts || { status: PASS, detail: 'No active criminal or civil cases against the entity or its directors.' },
    defaulter: profile.defaulter || { status: PASS, detail: 'Not found in RBI wilful defaulter list, CIBIL suit-filed list or SEBI debarred entities.' },
    sanctions: { status: PASS, detail: 'No match in UN, OFAC, EU or MHA UAPA lists. No PEP linkage found.' },
    news: profile.news || { status: PASS, detail: 'No adverse media in last 36 months.' },
  }
  r.pan.nameOnRecord = panName
  r.bank.nameOnRecord = bankName
  return CHECK_DEFS.map((d) => ({ ...d, ...r[d.key], checkedAt: v.checkedAt || new Date().toISOString() }))
}

// Cross-match the legal name across PAN, GST and bank records
export function crossMatch(v, checks) {
  const pan = checks.find((c) => c.key === 'pan')?.nameOnRecord || v.legalName.toUpperCase()
  const bank = checks.find((c) => c.key === 'bank')?.nameOnRecord || v.legalName.toUpperCase()
  const gst = v.legalName.toUpperCase()
  const score = (a, b) => {
    const n = (s) => s.replace(/^M\/S\.?\s*/, '').replace(/[^A-Z0-9 ]/g, '').replace(/\b(PVT|PRIVATE|LTD|LIMITED|LLP|M S)\b/g, '').replace(/\s+/g, ' ').trim()
    const x = n(a), y = n(b)
    if (x === y) return 100
    const wa = new Set(x.split(' ')), wb = new Set(y.split(' '))
    const inter = [...wa].filter((w) => wb.has(w)).length
    return Math.round((inter / Math.max(wa.size, wb.size)) * 100)
  }
  return { gst, pan, bank, panVsGst: score(pan, gst), bankVsGst: score(bank, gst) }
}

export const RISK_DIMENSIONS = [
  { key: 'financial', label: 'Financial health', weight: 0.2 },
  { key: 'legal', label: 'Legal & regulatory', weight: 0.2 },
  { key: 'reputation', label: 'Reputation & conduct', weight: 0.15 },
  { key: 'infosec', label: 'Data access & InfoSec', weight: 0.3 },
  { key: 'concentration', label: 'Concentration & dependency', weight: 0.15 },
]

// Score 0-100 where higher = riskier
export function computeRisk(v, checks) {
  const cat = CATEGORIES[v.category]
  const st = (k) => checks.find((c) => c.key === k)?.status
  const pen = (k, w, f) => (st(k) === FAIL ? f : st(k) === WARN ? w : 0)
  const base = { High: 45, Medium: 28, Low: 12 }[cat.dataAccess]
  const dims = {
    financial: clamp(18 + (v.turnoverCr < 5 ? 22 : v.turnoverCr < 25 ? 10 : 0) + pen('mca', 15, 35) + pen('gst', 20, 45)),
    legal: clamp(10 + pen('courts', 25, 50) + pen('defaulter', 30, 60) + pen('directors', 25, 55)),
    reputation: clamp(10 + pen('news', 30, 55) + (v.complaints || 0) * 3),
    infosec: clamp(base + (v.iso ? -12 : 10) + pen('bank', 8, 20)),
    concentration: clamp(10 + (v.share || 0) * 1.2 + (cat.material ? 15 : 0)),
  }
  let overall = Math.round(RISK_DIMENSIONS.reduce((s, d) => s + dims[d.key] * d.weight, 0))
  // Knock-out rule: any failed check forces High; material outsourcing is never Low
  const knockout = checks.some((c) => c.status === FAIL)
  if (knockout) overall = Math.max(overall, 55)
  if (cat.material || v.material) overall = Math.max(overall, 30)
  return { dims, overall, tier: tierOf(overall), knockout }
}
const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)))
export const tierOf = (s) => (s >= 50 ? 'High' : s >= 30 ? 'Medium' : 'Low')

export function approvalChain(v) {
  const cat = CATEGORIES[v.category]
  const chain = [
    { role: 'Procurement', person: 'Rahul Menon', title: 'Procurement Manager' },
    { role: 'Compliance', person: 'Sneha Kulkarni', title: 'Chief Compliance Officer' },
  ]
  if (cat.dataAccess !== 'Low') chain.push({ role: 'CISO', person: 'Vikram Rao', title: 'Chief Information Security Officer' })
  chain.push({ role: 'CRO', person: 'Anita Deshpande', title: 'Chief Risk Officer' })
  if (cat.material || v.material) chain.push({ role: 'Board', person: 'IT Strategy / Risk Committee', title: 'Board Committee (material outsourcing)' })
  return chain
}

export const ROLES = [
  { role: 'Procurement', person: 'Rahul Menon', title: 'Procurement Manager' },
  { role: 'Compliance', person: 'Sneha Kulkarni', title: 'Chief Compliance Officer' },
  { role: 'CISO', person: 'Vikram Rao', title: 'Chief Information Security Officer' },
  { role: 'CRO', person: 'Anita Deshpande', title: 'Chief Risk Officer' },
  { role: 'Board', person: 'IT Strategy / Risk Committee', title: 'Board Committee' },
]

export const STATUS_STYLES = {
  Active: 'bg-emerald-100 text-emerald-700',
  'Pending approval': 'bg-amber-100 text-amber-700',
  'Verification': 'bg-sky-100 text-sky-700',
  'Invited': 'bg-slate-100 text-slate-600',
  'Draft': 'bg-slate-100 text-slate-600',
  'Suspended': 'bg-rose-100 text-rose-700',
  'Rejected': 'bg-rose-100 text-rose-700',
}

export const TIER_STYLES = {
  High: 'bg-rose-100 text-rose-700 ring-rose-200',
  Medium: 'bg-amber-100 text-amber-700 ring-amber-200',
  Low: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
}
