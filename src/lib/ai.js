// VendorShield AI Risk Analyst.
// Demo build: an explainable assessment generated from the vendor's verified data, documents,
// alerts and category policy. In production the same evidence pack is sent to an LLM
// (via a server-side function, never from the browser) with this structure as the output schema.
import { CATEGORIES, approvalChain } from './engine'
import { RECOVERY_STATS } from './seedmore'

export const AI_MODEL = 'VendorShield Risk Analyst (LLM + rules, v2.3)'

export function assessVendor(v, alerts = []) {
  const cat = CATEGORIES[v.category]
  const checks = v.checks || []
  const risk = v.risk
  const flags = []
  const strengths = []
  const conditions = []
  const regs = []
  const sevOf = (s) => (s === 'fail' ? 'Critical' : 'High')

  checks.filter((c) => c.status !== 'pass').forEach((c) => flags.push({ severity: sevOf(c.status), title: c.name, evidence: c.detail, source: c.source }))
  alerts.filter((a) => a.vendorId === v.id && a.status !== 'Actioned').forEach((a) => flags.push({ severity: a.severity, title: a.title, evidence: a.detail, source: a.source }))

  const rec = RECOVERY_STATS[v.id]
  if (v.category === 'RECOVERY') {
    regs.push('RBI Fair Practices Code and recovery-agent instructions: no calls before 8 AM or after 7 PM, no intimidation, agents must be trained (IIBF DRA) and police-verified.')
    if (rec && rec.afterHours > 100) flags.push({ severity: 'Critical', title: `${rec.afterHours} calls after 7 PM in 30 days`, evidence: `${rec.afterHours} of ${rec.calls.toLocaleString('en-IN')} calls fell outside permitted hours. Only ${rec.recorded}% of calls recorded.`, source: 'Dialler logs (lender CRM)' })
    if (v.reqs && v.reqs.recording === false) flags.push({ severity: 'High', title: 'Calls not fully recorded', evidence: 'Vendor declared that not all recovery calls are recorded. Lender cannot evidence conduct during RBI inspection or Ombudsman complaints.', source: 'Vendor self-declaration' })
    if ((v.complaints || 0) >= 5) flags.push({ severity: 'High', title: `${v.complaints} borrower complaints (90 days)`, evidence: 'Complaint rate is above 3x the portfolio median for recovery agencies.', source: 'Grievance CRM' })
    conditions.push('Monthly sample audit of 2% of call recordings by Compliance.', 'Dialler-level hard block on calls outside 8 AM to 7 PM.', 'Penalty clause: 10% fee deduction per substantiated conduct complaint.')
  }
  if (cat.dataAccess !== 'Low') {
    if (v.iso) strengths.push('ISO 27001 certified: independent assurance on information-security controls.')
    else { flags.push({ severity: 'Medium', title: 'No ISO 27001 / SOC 2 certification', evidence: `${cat.label} will access customer data (${cat.dataAccess.toLowerCase()} sensitivity) without third-party security certification.`, source: 'Document review' }); conditions.push('Complete the VendorShield InfoSec questionnaire and a lender-led access review before go-live.', 'Customer data access only through lender VPN with MFA; no local downloads.') }
    regs.push('DPDP Act 2023: lender remains the Data Fiduciary; vendor is a Data Processor and needs a written contract with purpose and retention limits.')
  }
  if (cat.material || v.material) { regs.push('RBI Master Direction on Outsourcing of IT Services (2023): material outsourcing needs Board / committee approval, audit and inspection rights for RBI, BCP testing and exit plan.'); conditions.push('Tested exit and BCP plan, with data return within 30 days of termination.') }
  if ((v.share || 0) >= 25) flags.push({ severity: 'Medium', title: `Concentration: ${v.share}% of category spend`, evidence: 'A single provider above 25% of category spend creates dependency risk.', source: 'Spend analytics' })
  if (v.turnoverCr && v.turnoverCr < 5) flags.push({ severity: 'Medium', title: `Small balance sheet (₹${v.turnoverCr} Cr turnover)`, evidence: 'Limited ability to absorb penalties or invest in controls; higher continuity risk.', source: 'Audited financials' })

  if (checks.find((c) => c.key === 'gst')?.status === 'pass') strengths.push('GST registration active with regular return filing.')
  if (checks.find((c) => c.key === 'defaulter')?.status === 'pass' && checks.find((c) => c.key === 'sanctions')?.status === 'pass') strengths.push('No wilful-defaulter, regulator-debarment or sanctions match.')
  if (checks.find((c) => c.key === 'courts')?.status === 'pass') strengths.push('Clean litigation record for entity and directors.')
  if (v.turnoverCr >= 25) strengths.push(`Healthy scale: ₹${v.turnoverCr} Cr annual turnover.`)

  const crit = flags.filter((f) => f.severity === 'Critical').length
  const high = flags.filter((f) => f.severity === 'High').length
  let recommendation, tone
  if (crit > 0 || (risk && risk.overall >= 55)) { recommendation = 'Do not approve: escalate to CRO'; tone = 'red' }
  else if (high > 0 || (risk && risk.overall >= 40)) { recommendation = 'Approve with conditions'; tone = 'amber' }
  else { recommendation = 'Approve'; tone = 'green' }
  const confidence = Math.min(97, 78 + checks.filter((c) => c.status === 'pass').length * 2)

  const name = v.legalName
  const summary = tone === 'red'
    ? `${name} should not be onboarded in its current form. I found ${crit} critical and ${high} high-severity issues across ${checks.length} automated checks and ${alerts.filter((a) => a.vendorId === v.id).length} monitoring signals. The most serious is "${flags.find((f) => f.severity === 'Critical')?.title || flags[0]?.title}". For a ${cat.label.toLowerCase()} acting on the lender's behalf, this is a direct conduct and reputational exposure that RBI holds the lender accountable for.`
    : tone === 'amber'
      ? `${name} is a reasonable choice for ${cat.label.toLowerCase()} services, but ${flags.length} issue${flags.length === 1 ? '' : 's'} need${flags.length === 1 ? 's' : ''} to be closed through contract conditions before go-live. Identity, tax and legal checks are largely clean. The residual risk sits mainly in ${flags[0] ? flags[0].title.toLowerCase() : 'data access controls'}.`
      : `${name} is low risk and can be approved. All ${checks.length} automated checks are clear, the entity is financially sound, and its controls match what the lender's outsourcing policy requires for ${cat.label.toLowerCase()} providers.`

  const questions = [
    { q: 'Why this recommendation?', a: `Composite risk score is ${risk?.overall ?? 'not yet computed'} (${risk?.tier ?? '—'}). ${crit ? `${crit} critical issue(s) trigger the knock-out rule regardless of the weighted score.` : ''} Highest-scoring dimension: ${risk ? Object.entries(risk.dims).sort((a, b) => b[1] - a[1])[0][0] : '—'}. Each red flag above links to the source record that produced it.` },
    { q: 'What should go into the contract?', a: (conditions.length ? conditions : ['Standard outsourcing clauses: audit and RBI inspection rights, confidentiality, data return on exit, sub-contracting only with consent.']).join(' ') },
    { q: 'Who needs to approve?', a: `Route: ${approvalChain(v).map((c) => c.role).join(' → ')}. ${cat.material || v.material ? 'Board committee approval is mandatory because this is material outsourcing.' : 'Not material outsourcing, so Board approval is not required.'}` },
  ]

  return { summary, recommendation, tone, confidence, flags, strengths, conditions, regs, questions, generatedAt: new Date().toISOString(), evidenceCount: checks.length + (v.docs?.length || 0) + alerts.filter((a) => a.vendorId === v.id).length }
}
