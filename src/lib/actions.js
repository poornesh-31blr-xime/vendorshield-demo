// Maker-checker decision: only the role whose step is next may act.
export function applyDecision(v, user, decision, comment) {
  const now = new Date().toISOString()
  const idx = v.approvals.findIndex((a) => a.decision === 'Pending')
  if (idx < 0 || v.approvals[idx].role !== user.role) return v
  const approvals = v.approvals.map((a, i) => (i === idx ? { ...a, decision, at: now, comment, person: a.role === 'Board' ? a.person : user.person } : a))
  const last = idx === approvals.length - 1
  let status = v.status, extra = {}
  if (decision === 'Rejected') status = 'Rejected'
  else if (decision === 'Approved' && last) {
    status = 'Active'
    const start = new Date(v.invitedAt || v.audit?.[0]?.at || now)
    extra = { onboardedOn: now, onboardingDays: Math.max(1, Math.round((new Date(now) - start) / 86400000)) || 1 }
  }
  const audit = [...(v.audit || []), { at: now, actor: user.person, role: user.role, action: `${decision}${comment ? ': ' + comment : ''}` }]
  if (status === 'Active') audit.push({ at: now, actor: 'VendorShield Engine', role: 'System', action: 'Vendor activated. Vendor code created in ERP. Continuous monitoring started (daily GST, MCA, courts, media).' })
  return { ...v, approvals, status, audit, ...extra }
}
