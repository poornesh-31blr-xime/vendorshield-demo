// Demo-grade password hashing (FNV-1a + salt). Production uses Supabase Auth.
export function hashPw(pw, salt = 'vendorshield') {
  let h = 0x811c9dc5
  for (const ch of salt + ':' + pw) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0 }
  return 'fnv1a$' + h.toString(16)
}
export const REQUEST_TYPES = [
  { key: 'bank', label: 'Update bank account details', approver: 'Compliance', needs: 'New cancelled cheque + board resolution' },
  { key: 'renewal', label: 'Submit renewed certificate', approver: 'Compliance', needs: 'Renewed certificate (ISO, police verification, IIBF, insurance)' },
  { key: 'service', label: 'Add a new service / category', approver: 'Procurement', needs: 'Service description, rate card' },
  { key: 'rate', label: 'Rate card / contract revision', approver: 'Procurement', needs: 'Proposed rate card with justification' },
  { key: 'invoice', label: 'Invoice or payment query', approver: 'Procurement', needs: 'Invoice number, amount, due date' },
  { key: 'director', label: 'Change in directors / ownership', approver: 'Compliance', needs: 'Form DIR-12, new director KYC' },
  { key: 'incident', label: 'Report a security incident', approver: 'CISO', needs: 'What happened, when, data affected (report within 6 hours)' },
  { key: 'general', label: 'General query', approver: 'Procurement', needs: '' },
]
