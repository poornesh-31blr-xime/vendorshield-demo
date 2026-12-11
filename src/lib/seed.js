// Fictional demo data. Company names, GSTINs, PANs and people are invented for demonstration only.
import { buildChecks, computeRisk, approvalChain } from './engine'
import { moreVendors } from './seedmore'
import { hashPw } from './auth'
export const SEED_VERSION = 3

export const CLIENT = {
  name: 'Meridian Bharat Finance Ltd',
  type: 'NBFC-ML (Middle Layer)',
  short: 'Meridian Bharat',
  cin: 'U65929MH2009PLC191234',
  aum: '₹8,450 Cr',
}

const D = (s) => new Date(s).toISOString()

const raw = [
  {
    id: 'VS-1001', legalName: 'Trinetra Recovery Solutions Pvt Ltd', category: 'RECOVERY', city: 'Pune', state: 'Maharashtra',
    gstin: '27AAHCT4521K1Z8', pan: 'AAHCT4521K', cin: 'U74999PN2016PTC165432', entity: 'Private Limited', paidUp: 25, since: 'Jul 2017',
    udyam: 'UDYAM-MH-26-0123456', msme: 'Small', bank: 'HDFC Bank ••••4417', directors: ['Sanjay Pawar', 'Meena Pawar'],
    turnoverCr: 18.4, iso: false, share: 22, complaints: 9, contractValueL: 240, status: 'Active', onboardedOn: D('2025-03-14'), onboardingDays: 11,
    certs: [{ name: 'Agent police verification (batch 3)', expiry: '2026-12-28' }, { name: 'IIBF DRA certificates (142 agents)', expiry: '2027-06-30' }],
    profile: { news: { status: 'warn', detail: '2 regional news reports (Mar 2026) on aggressive recovery calls in Pune district. No FIR registered.' } },
    reqs: { agents: 142, police: true, iibf: true, coc: true, recording: true },
  },
  {
    id: 'VS-1002', legalName: 'Nimbus Datacloud Services Pvt Ltd', category: 'IT', city: 'Bengaluru', state: 'Karnataka',
    gstin: '29AAFCN7788Q1ZK', pan: 'AAFCN7788Q', cin: 'U72900KA2014PTC076543', entity: 'Private Limited', paidUp: 410, since: 'Jan 2015',
    udyam: null, msme: null, bank: 'ICICI Bank ••••9021', directors: ['Arvind Iyer', 'Kavya Reddy', 'Thomas Mathew'],
    turnoverCr: 312, iso: true, share: 38, complaints: 0, contractValueL: 1850, status: 'Active', onboardedOn: D('2024-11-02'), onboardingDays: 34, material: true,
    certs: [{ name: 'ISO 27001:2022', expiry: '2026-12-31' }, { name: 'SOC 2 Type II report', expiry: '2027-03-31' }, { name: 'VAPT report', expiry: '2027-01-15' }],
    profile: {},
    reqs: { iso: 'IN-27001-88412', soc2: true, dc: 'Mumbai (primary), Hyderabad (DR)', vapt: true, subcontract: 'None' },
  },
  {
    id: 'VS-1003', legalName: 'Saraswati Valuers & Engineers LLP', category: 'VALUER', city: 'Nashik', state: 'Maharashtra',
    gstin: '27AAMFS3321B1ZQ', pan: 'AAMFS3321B', cin: null, entity: 'LLP', paidUp: 0, since: 'Apr 2018',
    udyam: 'UDYAM-MH-18-0045122', msme: 'Micro', bank: 'Bank of Maharashtra ••••1180', directors: ['Ar. Prakash Joshi', 'Er. Swati Joshi'],
    turnoverCr: 2.1, iso: false, share: 4, complaints: 0, contractValueL: 18, status: 'Active', onboardedOn: D('2025-08-20'), onboardingDays: 6,
    certs: [{ name: 'IOV registration', expiry: '2027-09-30' }, { name: 'PI insurance', expiry: '2027-02-14' }],
    profile: {}, reqs: { iov: 'IOV/2018/MH/7741', pi: true },
  },
  {
    id: 'VS-1004', legalName: 'Udaan DSA Network Pvt Ltd', category: 'DSA', city: 'Jaipur', state: 'Rajasthan',
    gstin: '08AACCU5590M1Z3', pan: 'AACCU5590M', cin: 'U67190RJ2019PTC064411', entity: 'Private Limited', paidUp: 15, since: 'Sep 2019',
    udyam: 'UDYAM-RJ-17-0098765', msme: 'Small', bank: 'Axis Bank ••••6630', directors: ['Rohit Agarwal', 'Pooja Agarwal'],
    turnoverCr: 9.6, iso: false, share: 12, complaints: 2, contractValueL: 95, status: 'Active', onboardedOn: D('2025-05-09'), onboardingDays: 9,
    certs: [{ name: 'Signed DSA Code of Conduct', expiry: '2027-05-08' }],
    profile: {}, reqs: { sourcing: 14, coc: true, dpdp: true },
  },
  {
    id: 'VS-1005', legalName: 'Lakshya BPO Services Pvt Ltd', category: 'BPO', city: 'Noida', state: 'Uttar Pradesh',
    gstin: '09AADCL6612H1Z1', pan: 'AADCL6612H', cin: 'U74140UP2012PTC051177', entity: 'Private Limited', paidUp: 120, since: 'Feb 2013',
    udyam: null, msme: null, bank: 'Kotak Mahindra Bank ••••2204', directors: ['Neeraj Sharma', 'Ritu Malhotra'],
    turnoverCr: 46, iso: true, share: 18, complaints: 1, contractValueL: 420, status: 'Active', onboardedOn: D('2025-01-22'), onboardingDays: 15,
    certs: [{ name: 'ISO 27001:2022', expiry: '2027-04-18' }],
    profile: {}, reqs: { seats: 85, dlp: true, iso: 'IN-27001-55120' },
  },
  {
    id: 'VS-1006', legalName: 'GraminSetu BC Services Pvt Ltd', category: 'BC', city: 'Lucknow', state: 'Uttar Pradesh',
    gstin: '09AAICG2209D1ZP', pan: 'AAICG2209D', cin: 'U74900UP2017PTC093310', entity: 'Private Limited', paidUp: 40, since: 'Aug 2017',
    udyam: 'UDYAM-UP-50-0011223', msme: 'Small', bank: 'State Bank of India ••••8812', directors: ['Alok Tiwari', 'Shalini Verma'],
    turnoverCr: 14.2, iso: false, share: 9, complaints: 3, contractValueL: 160, status: 'Pending approval', onboardedOn: null, onboardingDays: null, material: true,
    certs: [{ name: 'Cash-in-transit insurance', expiry: '2027-01-31' }],
    profile: { courts: { status: 'warn', detail: '1 civil recovery suit (2024) filed by a former agent, Lucknow civil court. Amount ₹3.2 lakh. Pending.' } },
    reqs: { outlets: 310, iibf: true, cash: true },
    approvalsDone: ['Procurement', 'Compliance'],
  },
  {
    id: 'VS-1007', legalName: 'Kavach InfoSec Labs Pvt Ltd', category: 'IT', city: 'Hyderabad', state: 'Telangana',
    gstin: '36AAGCK1145F1ZT', pan: 'AAGCK1145F', cin: 'U72200TG2018PTC124567', entity: 'Private Limited', paidUp: 80, since: 'Jun 2018',
    udyam: 'UDYAM-TS-02-0034567', msme: 'Medium', bank: 'Yes Bank ••••3391', directors: ['Srinivas Rao', 'Lakshmi Prasanna'],
    turnoverCr: 58, iso: true, share: 7, complaints: 0, contractValueL: 210, status: 'Active', onboardedOn: D('2025-10-03'), onboardingDays: 13,
    certs: [{ name: 'ISO 27001:2022', expiry: '2027-08-11' }, { name: 'CERT-In empanelment', expiry: '2027-03-31' }],
    profile: {}, reqs: { iso: 'IN-27001-91002', soc2: true, dc: 'Hyderabad', vapt: true, subcontract: 'None' },
  },
  {
    id: 'VS-1008', legalName: 'Vighnaharta Collections & Field Services Pvt Ltd', category: 'RECOVERY', city: 'Thane', state: 'Maharashtra',
    gstin: '27AAGCV8890L1ZD', pan: 'AAGCV8890L', cin: 'U74990MH2015PTC268812', entity: 'Private Limited', paidUp: 10, since: 'Nov 2015',
    udyam: 'UDYAM-MH-33-0076543', msme: 'Micro', bank: 'Saraswat Co-op Bank ••••7709', directors: ['Ganesh Shinde', 'Prakash Kadam'],
    turnoverCr: 4.3, iso: false, share: 14, complaints: 17, contractValueL: 130, status: 'Active', onboardedOn: D('2024-07-18'), onboardingDays: 21,
    certs: [{ name: 'Agent police verification', expiry: '2026-12-15' }, { name: 'IIBF DRA certificates (64 agents)', expiry: '2026-12-20' }],
    profile: {
      news: { status: 'fail', detail: 'Social media complaints (Nov 2026) alleging calls to borrower relatives after 7 PM. 3 posts with >10k views.' },
      courts: { status: 'warn', detail: 'Consumer complaint before Thane District Commission (2025) naming the agency. Pending.' },
    },
    reqs: { agents: 64, police: true, iibf: true, coc: true, recording: false },
  },
  {
    id: 'VS-1009', legalName: 'Arohan Document Storage Pvt Ltd', category: 'RECORDS', city: 'Chennai', state: 'Tamil Nadu',
    gstin: '33AAKCA4471R1ZH', pan: 'AAKCA4471R', cin: 'U63090TN2011PTC082231', entity: 'Private Limited', paidUp: 60, since: 'Mar 2011',
    udyam: null, msme: null, bank: 'Indian Bank ••••5521', directors: ['K. Ramesh', 'Divya Natarajan'],
    turnoverCr: 31, iso: true, share: 3, complaints: 0, contractValueL: 42, status: 'Active', onboardedOn: D('2025-06-12'), onboardingDays: 8,
    certs: [{ name: 'Fire NOC (Ambattur facility)', expiry: '2027-01-08' }],
    profile: {}, reqs: { vault: 'Plot 22, Ambattur Industrial Estate, Chennai', cctv: true },
  },
  {
    id: 'VS-1010', legalName: 'PayRail Tech Solutions Pvt Ltd', category: 'IT', city: 'Gurugram', state: 'Haryana',
    gstin: '06AAJCP3302N1ZS', pan: 'AAJCP3302N', cin: 'U72900HR2020PTC087654', entity: 'Private Limited', paidUp: 35, since: 'Feb 2020',
    udyam: 'UDYAM-HR-05-0067890', msme: 'Small', bank: 'IDFC FIRST Bank ••••4410', directors: ['Karan Bhatia', 'Nisha Gupta'],
    turnoverCr: 11.8, iso: false, share: 26, complaints: 0, contractValueL: 360, status: 'Verification', onboardedOn: null, onboardingDays: null, material: true,
    certs: [],
    profile: {
      directors: { status: 'warn', detail: 'Director Karan Bhatia is also director in 1 struck-off company (2021). Not disqualified under Sec 164(2).' },
      bank: { status: 'warn', detail: '₹1 penny-drop successful. Beneficiary name "PAYRAIL TECHNOLOGIES". Name match 78% (fuzzy).' },
    },
    bankName: 'PAYRAIL TECHNOLOGIES',
    reqs: { iso: 'Applied (audit in Jan 2027)', soc2: false, dc: 'AWS Mumbai (ap-south-1)', vapt: true, subcontract: '1 (QA vendor, Pune)' },
  },
  {
    id: 'VS-1011', legalName: 'Deccan Field Verification Agency', category: 'FI', city: 'Hyderabad', state: 'Telangana',
    gstin: '36AAPFD7712C1ZW', pan: 'AAPFD7712C', cin: null, entity: 'Partnership Firm', paidUp: 0, since: 'Oct 2016',
    udyam: 'UDYAM-TS-20-0012345', msme: 'Micro', bank: 'Canara Bank ••••6128', directors: ['Mohd. Imran', 'Ravi Teja'],
    turnoverCr: 3.4, iso: false, share: 6, complaints: 1, contractValueL: 36, status: 'Active', onboardedOn: D('2025-09-01'), onboardingDays: 7,
    certs: [{ name: 'Verifier police verification', expiry: '2027-02-28' }],
    profile: {}, reqs: { agents: 38, police: true, geotag: true },
  },
  {
    id: 'VS-1012', legalName: 'Shubh Labh DSA Associates Pvt Ltd', category: 'DSA', city: 'Indore', state: 'Madhya Pradesh',
    gstin: '23AAMCS6650G1ZB', pan: 'AAMCS6650G', cin: 'U67120MP2018PTC046512', entity: 'Private Limited', paidUp: 5, since: 'May 2018',
    udyam: 'UDYAM-MP-23-0054321', msme: 'Micro', bank: 'Punjab National Bank ••••0937', directors: ['Manoj Jain', 'Sunita Jain'],
    turnoverCr: 1.9, iso: false, share: 8, complaints: 4, contractValueL: 28, status: 'Suspended', onboardedOn: D('2024-02-10'), onboardingDays: 18,
    certs: [{ name: 'Signed DSA Code of Conduct', expiry: '2026-02-09' }],
    profile: {
      gst: { status: 'fail', detail: 'GSTIN 23AAMCS6650G1ZB CANCELLED suo-moto on 02 Dec 2026 (returns not filed for 6 consecutive months).' },
      mca: { status: 'warn', detail: 'Annual return for FY 2025-26 not filed with MCA (due 29 Nov 2026).' },
    },
    reqs: { sourcing: 3, coc: true, dpdp: false },
  },
  {
    id: 'VS-1013', legalName: 'Matrix Print & Dispatch Pvt Ltd', category: 'RECORDS', city: 'Mumbai', state: 'Maharashtra',
    gstin: '27AAECM2290P1ZU', pan: 'AAECM2290P', cin: 'U22219MH2008PTC181190', entity: 'Private Limited', paidUp: 50, since: 'Dec 2008',
    udyam: 'UDYAM-MH-19-0021987', msme: 'Medium', bank: 'Bank of Baroda ••••7745', directors: ['Hemant Shah', 'Farah Merchant'],
    turnoverCr: 27, iso: true, share: 5, complaints: 0, contractValueL: 55, status: 'Active', onboardedOn: D('2025-04-25'), onboardingDays: 10,
    certs: [{ name: 'Facility insurance', expiry: '2027-03-20' }],
    profile: {}, reqs: { vault: 'Gala 14, Andheri MIDC, Mumbai', cctv: true },
  },
  {
    id: 'VS-1014', legalName: 'Sanjeevani Legal Associates LLP', category: 'LEGAL', city: 'Kolkata', state: 'West Bengal',
    gstin: '19AAQFS1180E1ZM', pan: 'AAQFS1180E', cin: null, entity: 'LLP', paidUp: 0, since: 'Jan 2014',
    udyam: null, msme: null, bank: 'UCO Bank ••••3306', directors: ['Adv. Debashis Sen', 'Adv. Rupa Ghosh'],
    turnoverCr: 6.2, iso: false, share: 4, complaints: 0, contractValueL: 48, status: 'Invited', onboardedOn: null, onboardingDays: null,
    certs: [], profile: {}, reqs: {},
  },
  {
    id: 'VS-1015', legalName: 'Sahyog Recovery Services Pvt Ltd', category: 'RECOVERY', city: 'Pune', state: 'Maharashtra', scenario: 'risky',
    contact: 'Mahesh Gaikwad', email: 'mahesh@sahyogrecovery.example', contractValueL: 180, status: 'Invited', directors: ['Mahesh Gaikwad'], certs: [], profile: {}, reqs: {},
  },
  {
    id: 'VS-1016', legalName: 'Aadhya Cloud Technologies Pvt Ltd', category: 'IT', city: 'Bengaluru', state: 'Karnataka', scenario: 'clean',
    contact: 'Shreya Menon', email: 'shreya@aadhyacloud.example', contractValueL: 520, status: 'Invited', directors: ['Shreya Menon'], certs: [], profile: {}, reqs: {},
  },
  ...moreVendors(),
]

function hydrate(v) {
  const checkedAt = v.onboardedOn || D('2026-12-09T10:15:00')
  const checks = v.status === 'Invited' ? [] : buildChecks({ ...v, checkedAt }, { ...v.profile, bankName: v.bankName })
  const risk = checks.length ? computeRisk(v, checks) : null
  const chain = approvalChain(v)
  const approvals = chain.map((c, i) => {
    const done = v.status === 'Active' || v.status === 'Suspended' || (v.approvalsDone || []).includes(c.role)
    const at = done ? new Date(new Date(v.onboardedOn || '2026-12-08').getTime() - (chain.length - i) * 86400000 * 1.3).toISOString() : null
    return { ...c, decision: done ? 'Approved' : 'Pending', at, comment: done ? defaultComment(c.role, v) : '' }
  })
  const audit = [
    { at: new Date(new Date(v.onboardedOn || '2026-12-05').getTime() - 86400000 * (v.onboardingDays || 6)).toISOString(), actor: 'Priya Nair', role: 'Vendor Manager', action: 'Vendor invited to self-onboard' },
    ...(checks.length ? [{ at: checkedAt, actor: 'VendorShield Engine', role: 'System', action: `10 automated checks completed. Risk score ${risk.overall} (${risk.tier})` }] : []),
    ...approvals.filter((a) => a.decision === 'Approved').map((a) => ({ at: a.at, actor: a.person, role: a.role, action: `Approved: ${a.comment}` })),
    ...(v.status === 'Suspended' ? [{ at: D('2026-12-02T11:40:00'), actor: 'VendorShield Engine', role: 'System', action: 'Auto-suspended: GSTIN cancelled. Payments on hold.' }] : []),
  ].sort((a, b) => new Date(a.at) - new Date(b.at))
  const docs = v.status === 'Invited' ? [] : ['GST Registration Certificate', 'PAN Card', 'Certificate of Incorporation / Partnership Deed', 'Cancelled Cheque', 'Latest 2 years Audited Financials'].map((n) => ({ name: n, file: n.toLowerCase().replace(/[^a-z]+/g, '_') + '.pdf', verified: true }))
  return { ...v, seedVersion: SEED_VERSION, invitedAt: v.status === 'Invited' ? D('2026-12-10T11:00:00') : undefined, checks, risk, approvals, audit, docs, consent: v.status !== 'Invited' ? { name: v.directors[0], at: checkedAt, ip: '103.21.58.' + (10 + v.id.slice(-2) * 3) } : null }
}

function defaultComment(role, v) {
  return {
    Procurement: 'Commercials and SLA agreed. Rate card within budget.',
    Compliance: 'KYC complete. Outsourcing agreement as per RBI MD clauses (audit rights, confidentiality, termination).',
    CISO: v.iso ? 'ISO 27001 verified. Data access limited via role-based VPN.' : 'Access limited to collection CRM, read-only. Quarterly access review.',
    CRO: 'Residual risk within appetite.',
    Board: 'Material outsourcing noted and approved by IT Strategy Committee.',
  }[role]
}

const ACCOUNTS = {
  'VS-1001': { email: 'ops@trinetrarecovery.example', name: 'Sanjay Pawar', requests: [
    { id: 'RQ-2101', type: 'renewal', subject: 'Police verification renewal for agent batch 3', detail: 'Batch 3 (38 agents) police verification renewed by Pune Rural police. Certificates attached.', status: 'In review', createdAt: '2026-12-09T10:20:00Z', from: 'vendor', attachments: ['police_verification_batch3_2026.pdf'], thread: [{ by: 'Sanjay Pawar', role: 'Vendor', at: '2026-12-09T10:20:00Z', text: 'Submitted renewed certificates for batch 3.' }, { by: 'Sneha Kulkarni', role: 'Compliance', at: '2026-12-10T09:05:00Z', text: 'Received. Verifying with the issuing police station; will close by 13 Dec.' }] },
    { id: 'RQ-2088', type: 'invoice', subject: 'November invoice INV/TRS/2026/1142 not paid', detail: 'Invoice of ₹18,40,000 dated 01 Nov 2026 is past the 30-day term.', status: 'Closed', createdAt: '2026-12-02T08:00:00Z', from: 'vendor', attachments: ['INV-TRS-2026-1142.pdf'], thread: [{ by: 'Sanjay Pawar', role: 'Vendor', at: '2026-12-02T08:00:00Z', text: 'Please check status of payment.' }, { by: 'Rahul Menon', role: 'Procurement', at: '2026-12-03T12:30:00Z', text: 'Released via NEFT on 03 Dec, UTR HDFCN52026120312345.' }] },
    { id: 'RQ-2109', type: 'evidence', subject: 'Evidence requested: call-recording sample for November', detail: 'Please upload 50 random call recordings from November and the dialler log showing calling hours.', status: 'Awaiting vendor', createdAt: '2026-12-10T15:00:00Z', from: 'lender', attachments: [], thread: [{ by: 'Sneha Kulkarni', role: 'Compliance', at: '2026-12-10T15:00:00Z', text: 'Raised after adverse media alert. SLA 72 hours.' }] },
  ] },
  'VS-1002': { email: 'compliance@nimbusdatacloud.example', name: 'Kavya Reddy', requests: [
    { id: 'RQ-2095', type: 'renewal', subject: 'ISO 27001 surveillance audit scheduled', detail: 'Recertification audit by the certification body is on 18 Dec 2026. New certificate expected by 24 Dec.', status: 'Open', createdAt: '2026-12-05T06:30:00Z', from: 'vendor', attachments: ['audit_schedule_letter.pdf'], thread: [{ by: 'Kavya Reddy', role: 'Vendor', at: '2026-12-05T06:30:00Z', text: 'Sharing the audit schedule ahead of expiry.' }] },
  ] },
  'VS-1010': { email: 'karan@payrail.example', name: 'Karan Bhatia', requests: [] },
}

export const seedVendors = raw.map(hydrate).map((v) => {
  const a = ACCOUNTS[v.id]
  if (!a) return { ...v, requests: [] }
  return { ...v, account: { email: a.email, name: a.name, pw: hashPw('demo1234'), createdAt: v.onboardedOn || '2026-12-01T00:00:00Z' }, requests: a.requests }
})

export const seedAlerts = [
  { id: 'AL-501', vendorId: 'VS-1012', severity: 'Critical', type: 'GST', title: 'GSTIN cancelled', detail: 'GSTIN 23AAMCS6650G1ZB cancelled suo-moto by GST department. Vendor auto-suspended; ₹4.6 lakh payout on hold to protect ITC.', source: 'GSTN via GSP (daily)', at: D('2026-12-02T09:05:00'), status: 'Open' },
  { id: 'AL-502', vendorId: 'VS-1008', severity: 'Critical', type: 'Conduct', title: 'Complaint spike: recovery calls after 7 PM', detail: '17 borrower complaints in 14 days (baseline 2). 11 mention calls after 7 PM or to relatives. Breaches RBI Fair Practices Code on recovery.', source: 'Grievance CRM + call logs', at: D('2026-12-10T19:42:00'), status: 'Open' },
  { id: 'AL-503', vendorId: 'VS-1002', severity: 'High', type: 'Certificate', title: 'ISO 27001 certificate expiring in 20 days', detail: 'ISO 27001:2022 for Nimbus Datacloud expires 31 Dec 2026. Material IT outsourcing: renewal evidence required before expiry.', source: 'Certificate tracker', at: D('2026-12-11T08:00:00'), status: 'Open' },
  { id: 'AL-504', vendorId: 'VS-1010', severity: 'High', type: 'Director', title: 'Director linked to struck-off company', detail: 'Karan Bhatia (DIN 08xxxx21) was director of a company struck off in 2021. Not disqualified, flagged for Compliance review.', source: 'MCA21 DIN watch', at: D('2026-12-09T10:16:00'), status: 'Open' },
  { id: 'AL-505', vendorId: 'VS-1008', severity: 'High', type: 'Certificate', title: 'Agent police verification expiring in 4 days', detail: 'Police verification for 64 agents expires 15 Dec 2026. Agents will be blocked from field allocation on expiry.', source: 'Certificate tracker', at: D('2026-12-11T08:00:00'), status: 'Open' },
  { id: 'AL-506', vendorId: 'VS-1001', severity: 'Medium', type: 'News', title: 'Adverse media: aggressive recovery (Pune)', detail: '2 regional news reports. No FIR. Recommend call-recording sample audit.', source: 'Adverse media engine', at: D('2026-12-06T14:20:00'), status: 'Acknowledged' },
  { id: 'AL-507', vendorId: 'VS-1012', severity: 'Medium', type: 'MCA', title: 'Annual return not filed', detail: 'MGT-7 for FY 2025-26 overdue with MCA (due 29 Nov 2026).', source: 'MCA21 filings watch', at: D('2026-12-01T07:30:00'), status: 'Acknowledged' },
  { id: 'AL-508', vendorId: 'VS-1006', severity: 'Low', type: 'Litigation', title: 'New hearing date in civil suit', detail: 'Next hearing on 22 Jan 2027 in Lucknow civil court (₹3.2 lakh recovery suit).', source: 'e-Courts aggregator', at: D('2026-12-07T12:00:00'), status: 'Open' },
]
