import { Link } from 'react-router-dom'
import { PhoneOff, Users, MessageSquareWarning, Mic } from 'lucide-react'
import { useStore } from '../lib/store'
import { RECOVERY_STATS, TRENDS } from '../lib/seedmore'
import { PageHeader, Stat, Badge, TierBadge, StatusBadge } from '../components/ui'
import { LineChart } from '../components/charts'

export default function Recovery() {
  const { vendors } = useStore()
  const agencies = vendors.filter((v) => v.category === 'RECOVERY' && v.status !== 'Invited').map((v, i) => {
    const s = RECOVERY_STATS[v.id] || { agents: 20 + ((i * 17) % 60), calls: 6000 + ((i * 3791) % 9000), afterHours: (v.complaints || 0) * 4 + (i % 3), complaints: v.complaints || 0, ptpRate: 38 + (i * 7) % 15, resolution: 55 + (i * 5) % 20, recorded: 92 + (i % 8) }
    return { v, s }
  }).sort((a, b) => b.s.afterHours - a.s.afterHours)
  const sum = (k) => agencies.reduce((x, a) => x + a.s[k], 0)
  return (
    <div>
      <PageHeader title="Recovery agency conduct monitor" subtitle="Fair Practices Code watch: calling hours, complaints, call recording, agent certification" />
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        <Stat label="Agencies / agents" value={`${agencies.length} / ${sum('agents')}`} icon={Users} />
        <Stat label="Calls after 7 PM (30d)" value={sum('afterHours')} sub="Target: zero" icon={PhoneOff} tone="rose" />
        <Stat label="Borrower complaints (30d)" value={sum('complaints')} sub="Linked from grievance CRM" icon={MessageSquareWarning} tone="amber" />
        <Stat label="Calls recorded" value={`${Math.round(agencies.reduce((x, a) => x + a.s.recorded, 0) / agencies.length)}%`} sub="Policy: 100%" icon={Mic} tone="amber" />
      </div>
      <div className="card p-6 mt-6">
        <div className="flex items-baseline justify-between mb-2"><h2 className="text-lg font-bold">After-hours calls and complaints</h2><span className="text-xs text-slate-500">All agencies, 2026</span></div>
        <div className="flex gap-4 text-sm mb-2"><span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-rose-600" />Calls after 7 PM</span><span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-amber-500" />Complaints</span></div>
        <LineChart labels={TRENDS.months} series={[{ name: 'After hours', data: TRENDS.afterHoursCalls, color: '#e11d48' }, { name: 'Complaints', data: TRENDS.complaints, color: '#f59e0b' }]} />
        <p className="text-sm text-rose-700 font-medium mt-2">Spike in Nov to Dec traced to Vighnaharta Collections (312 after-hours calls). Auto-alert raised; CRO action pending.</p>
      </div>
      <div className="card overflow-hidden mt-6">
        <table className="w-full">
          <thead className="bg-slate-50"><tr>{['Agency', 'Status', 'Risk', 'Agents', 'Calls (30d)', 'After 7 PM', 'Complaints', 'Recorded', 'PTP rate'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
          <tbody>{agencies.map(({ v, s }) => (
            <tr key={v.id} className="border-t hover:bg-slate-50">
              <td className="td"><Link to={`/app/vendors/${v.id}?tab=ai`} className="font-semibold hover:text-brand-600">{v.legalName}</Link><div className="text-xs text-slate-500">{v.city}</div></td>
              <td className="td"><StatusBadge status={v.status} /></td><td className="td"><TierBadge tier={v.risk?.tier} /></td>
              <td className="td">{s.agents}</td><td className="td">{s.calls.toLocaleString('en-IN')}</td>
              <td className="td"><Badge className={s.afterHours > 100 ? 'bg-rose-600 text-white' : s.afterHours > 20 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-50 text-emerald-700'}>{s.afterHours}</Badge></td>
              <td className="td font-semibold">{s.complaints}</td>
              <td className="td"><span className={s.recorded < 90 ? 'text-rose-600 font-bold' : ''}>{s.recorded}%</span></td>
              <td className="td">{s.ptpRate}%</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}
