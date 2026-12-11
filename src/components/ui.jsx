import { CATEGORIES, STATUS_STYLES, TIER_STYLES } from '../lib/engine'
import { CheckCircle2, AlertTriangle, XCircle, Loader2, Circle } from 'lucide-react'

export const Badge = ({ className = '', children }) => <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${className}`}>{children}</span>
export const TierBadge = ({ tier }) => (tier ? <Badge className={`ring-1 ${TIER_STYLES[tier]}`}>{tier} risk</Badge> : <Badge className="bg-slate-100 text-slate-500">Not scored</Badge>)
export const StatusBadge = ({ status }) => <Badge className={STATUS_STYLES[status] || 'bg-slate-100'}>{status}</Badge>
export const CategoryBadge = ({ category }) => <Badge className={CATEGORIES[category].color}>{CATEGORIES[category].short}</Badge>

export function CheckIcon({ status, className = 'w-5 h-5' }) {
  if (status === 'pass') return <CheckCircle2 className={`${className} text-emerald-600`} />
  if (status === 'warn') return <AlertTriangle className={`${className} text-amber-500`} />
  if (status === 'fail') return <XCircle className={`${className} text-rose-600`} />
  if (status === 'running') return <Loader2 className={`${className} text-brand-600 animate-spin`} />
  return <Circle className={`${className} text-slate-300`} />
}

export function ScoreRing({ score, size = 120 }) {
  const tier = score >= 50 ? '#e11d48' : score >= 30 ? '#f59e0b' : '#10b981'
  const r = size / 2 - 10, c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#e2e8f0" strokeWidth="10" fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={tier} strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * score) / 100} style={{ transition: 'stroke-dashoffset 1s ease' }} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="rotate-90 origin-center" fill="#0f172a" fontSize={size / 3.6} fontWeight="800" transform={`rotate(90 ${size / 2} ${size / 2})`}>{score}</text>
    </svg>
  )
}

export function Bar({ value }) {
  const color = value >= 50 ? 'bg-rose-500' : value >= 30 ? 'bg-amber-400' : 'bg-emerald-500'
  return <div className="h-2.5 w-full rounded-full bg-slate-100"><div className={`h-2.5 rounded-full ${color}`} style={{ width: `${value}%`, transition: 'width 1s' }} /></div>
}

export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
    <div><h1 className="text-2xl font-bold text-slate-900">{title}</h1>{subtitle && <p className="text-slate-500 mt-1">{subtitle}</p>}</div>
    <div className="flex gap-2">{actions}</div>
  </div>
)

export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div className={`card w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] overflow-auto`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b px-6 py-4"><h3 className="text-lg font-bold">{title}</h3><button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">×</button></div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export const Stat = ({ label, value, sub, icon: Icon, tone = 'brand' }) => {
  const tones = { brand: 'bg-brand-50 text-brand-600', rose: 'bg-rose-50 text-rose-600', amber: 'bg-amber-50 text-amber-600', emerald: 'bg-emerald-50 text-emerald-600' }
  return (
    <div className="card p-5 flex items-start gap-4">
      {Icon && <div className={`rounded-lg p-2.5 ${tones[tone]}`}><Icon className="w-6 h-6" /></div>}
      <div><div className="text-sm text-slate-500 font-medium">{label}</div><div className="text-3xl font-extrabold text-slate-900 mt-0.5">{value}</div>{sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}</div>
    </div>
  )
}
