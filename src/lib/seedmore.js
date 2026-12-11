// Additional fictional vendors generated deterministically for a fuller demo portfolio.
const CITIES = [['Mumbai', 'Maharashtra', '27'], ['Pune', 'Maharashtra', '27'], ['Bengaluru', 'Karnataka', '29'], ['Chennai', 'Tamil Nadu', '33'], ['Hyderabad', 'Telangana', '36'], ['New Delhi', 'Delhi', '07'], ['Ahmedabad', 'Gujarat', '24'], ['Jaipur', 'Rajasthan', '08'], ['Kolkata', 'West Bengal', '19'], ['Lucknow', 'Uttar Pradesh', '09'], ['Kochi', 'Kerala', '32'], ['Indore', 'Madhya Pradesh', '23'], ['Gurugram', 'Haryana', '06'], ['Nagpur', 'Maharashtra', '27'], ['Coimbatore', 'Tamil Nadu', '33']]
const NAMES = {
  RECOVERY: ['Suraksha Asset Recovery', 'Nirmal Collections', 'Disha Recovery Associates', 'Sankalp Debt Solutions', 'Pragati Field Collections'],
  DSA: ['Vishwas Loan Partners', 'Sampark Finserv DSA', 'Prerna Credit Connect', 'Ujjwal Loan Desk', 'Setu Financial Associates'],
  IT: ['Akashganga Cloud Systems', 'Tarang Software Labs', 'Vajra Cyber Defence', 'Navya Digital Lending Tech', 'Sutra Data Analytics'],
  BPO: ['Samvaad Contact Solutions', 'Sahayak Process Services', 'Dhwani Voice BPO'],
  BC: ['Sakhi Grameen BC Network', 'Jan Seva BC Services', 'Kisan Mitra Correspondents'],
  VALUER: ['Bhoomi Valuation Consultants', 'Sthapatya Valuers', 'Vastu Technical Services'],
  FI: ['Satya Field Verification', 'Drishti Verification Services', 'Pehchaan Investigations'],
  LEGAL: ['Nyaya Legal Partners', 'Vidhi Law Chambers'],
  RECORDS: ['Surakshit Records Management', 'Dastavez Archival Services'],
}
const FIRST = ['Amit', 'Neha', 'Rajesh', 'Kiran', 'Suresh', 'Anjali', 'Manish', 'Deepa', 'Arjun', 'Fatima', 'Harpreet', 'Joseph', 'Lakshmi', 'Nitin', 'Ritu', 'Sameer', 'Tanvi', 'Venkat', 'Zoya', 'Gaurav']
const LAST = ['Sharma', 'Iyer', 'Patel', 'Reddy', 'Banerjee', 'Khan', 'Singh', 'Nair', 'Joshi', 'Mehta', 'Pillai', 'Das', 'Kulkarni', 'Gill', 'Fernandes']
const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank', 'Bank of Baroda', 'Canara Bank', 'IndusInd Bank']
const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

let seed = 42
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const pick = (a) => a[Math.floor(rnd() * a.length)]
const D = (s) => new Date(s).toISOString()

export function moreVendors() {
  const out = []
  let n = 1101
  for (const [cat, names] of Object.entries(NAMES)) {
    for (const base of names) {
      const [city, state, code] = pick(CITIES)
      const llp = rnd() < 0.2
      const legalName = `${base} ${llp ? 'LLP' : 'Pvt Ltd'}`
      const pan = 'AA' + pick(L) + (llp ? 'F' : 'C') + base[0].toUpperCase() + String(1000 + Math.floor(rnd() * 8999)) + pick(L)
      const gstin = `${code}${pan}1Z${pick(L)}`
      const year = 2008 + Math.floor(rnd() * 14)
      const turnoverCr = +(cat === 'IT' ? 15 + rnd() * 180 : 1.5 + rnd() * 40).toFixed(1)
      const onboardMonth = 1 + Math.floor(rnd() * 22)
      const on = new Date(2025, onboardMonth - 1, 1 + Math.floor(rnd() * 27))
      const r = rnd()
      const profile = {}
      let complaints = Math.floor(rnd() * 3)
      if (cat === 'RECOVERY' && r < 0.5) { complaints = 4 + Math.floor(rnd() * 8); profile.news = { status: 'warn', detail: 'Borrower complaints on social media about repeated calls. No regulatory action.' } }
      if (r > 0.9) profile.courts = { status: 'warn', detail: '1 commercial dispute pending (2025). Amount below ₹10 lakh.' }
      if (r > 0.95 && cat !== 'IT') profile.mca = { status: 'warn', detail: 'Annual return filed 41 days late for FY 2024-25.' }
      const iso = cat === 'IT' || (cat === 'BPO' && rnd() < 0.7) || (cat === 'RECORDS' && rnd() < 0.5)
      out.push({
        id: 'VS-' + n++, legalName, category: cat, city, state, gstin, pan,
        cin: llp ? null : `U${70000 + Math.floor(rnd() * 9999)}${code === '27' ? 'MH' : 'KA'}${year}PTC${100000 + Math.floor(rnd() * 99999)}`,
        entity: llp ? 'LLP' : 'Private Limited', paidUp: 5 + Math.floor(rnd() * 200), since: `Apr ${year}`,
        udyam: turnoverCr < 50 ? `UDYAM-${state.slice(0, 2).toUpperCase()}-${10 + Math.floor(rnd() * 80)}-00${10000 + Math.floor(rnd() * 89999)}` : null,
        msme: turnoverCr < 5 ? 'Micro' : turnoverCr < 50 ? 'Small' : null,
        bank: `${pick(BANKS)} ••••${1000 + Math.floor(rnd() * 8999)}`,
        directors: [`${pick(FIRST)} ${pick(LAST)}`, `${pick(FIRST)} ${pick(LAST)}`],
        turnoverCr, iso, share: 2 + Math.floor(rnd() * 15), complaints,
        contractValueL: Math.round(cat === 'IT' ? 80 + rnd() * 600 : 10 + rnd() * 150),
        status: 'Active', onboardedOn: D(on), onboardingDays: Math.max(2, Math.round(on.getFullYear() === 2025 && onboardMonth < 6 ? 14 + rnd() * 20 : 3 + rnd() * 8)),
        certs: iso ? [{ name: 'ISO 27001:2022', expiry: D(new Date(2027, Math.floor(rnd() * 12), 15)) }] : cat === 'RECOVERY' || cat === 'FI' ? [{ name: 'Agent police verification', expiry: D(new Date(2026, 11 + Math.floor(rnd() * 8), 10)) }] : [],
        profile, reqs: {},
      })
    }
  }
  return out
}

// 12-month portfolio trends (Jan to Dec 2026) for dashboards
export const TRENDS = {
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  onboardingDays: [31, 29, 27, 24, 19, 15, 12, 9.5, 8, 6.8, 5.9, 5.2],
  avgRisk: [38, 37, 37, 35, 34, 33, 33, 31, 30, 30, 29, 31],
  alerts: [4, 6, 5, 7, 9, 8, 11, 10, 12, 9, 14, 16],
  vendorsOnboarded: [2, 3, 2, 4, 5, 4, 6, 5, 7, 6, 8, 5],
  afterHoursCalls: [42, 38, 35, 31, 29, 33, 27, 22, 19, 24, 61, 88],
  complaints: [9, 8, 7, 7, 6, 7, 5, 4, 4, 6, 15, 23],
}

// Recovery agency conduct data (last 30 days)
export const RECOVERY_STATS = {
  'VS-1001': { agents: 142, calls: 48210, afterHours: 61, complaints: 9, ptpRate: 41, resolution: 63, recorded: 99 },
  'VS-1008': { agents: 64, calls: 21980, afterHours: 312, complaints: 17, ptpRate: 47, resolution: 58, recorded: 71 },
}
