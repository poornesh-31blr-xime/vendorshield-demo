export function LineChart({ labels, series, height = 200, suffix = '' }) {
  const W = 600, H = height, P = 32
  const all = series.flatMap((s) => s.data)
  const max = Math.max(...all) * 1.15, min = 0
  const x = (i) => P + (i * (W - P * 2)) / (labels.length - 1)
  const y = (v) => H - P - ((v - min) / (max - min)) * (H - P * 2)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => <line key={t} x1={P} x2={W - P} y1={P + t * (H - P * 2)} y2={P + t * (H - P * 2)} stroke="#eef2f7" />)}
      {labels.map((l, i) => <text key={l} x={x(i)} y={H - 8} fontSize="11" textAnchor="middle" fill="#94a3b8">{l}</text>)}
      {series.map((s) => (
        <g key={s.name}>
          <polyline fill="none" stroke={s.color} strokeWidth="3" strokeLinejoin="round" points={s.data.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
          {s.data.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={i === s.data.length - 1 ? 5 : 2.5} fill={s.color} />)}
          <text x={x(s.data.length - 1) - 6} y={y(s.data[s.data.length - 1]) - 10} fontSize="13" fontWeight="700" textAnchor="end" fill={s.color}>{s.data[s.data.length - 1]}{suffix}</text>
        </g>
      ))}
    </svg>
  )
}

export function HBars({ rows, format = (v) => v, color = 'bg-brand-500' }) {
  const max = Math.max(...rows.map((r) => r.value), 1)
  return (
    <div className="space-y-2.5">{rows.map((r) => (
      <div key={r.label}>
        <div className="flex justify-between text-sm"><span className="text-slate-700">{r.label}</span><span className="font-semibold">{format(r.value)}</span></div>
        <div className="h-2.5 rounded-full bg-slate-100"><div className={`h-2.5 rounded-full ${r.color || color}`} style={{ width: `${(r.value / max) * 100}%` }} /></div>
      </div>
    ))}</div>
  )
}

export function Donut({ parts, size = 150, label }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  const r = size / 2 - 14, c = 2 * Math.PI * r
  let off = 0
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} className="-rotate-90 shrink-0">
        {parts.map((p) => { const len = (p.value / total) * c; const el = <circle key={p.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeWidth="22" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} />; off += len; return el })}
      </svg>
      <div className="space-y-1.5">{label && <div className="text-sm font-semibold text-slate-500">{label}</div>}{parts.map((p) => <div key={p.label} className="flex items-center gap-2 text-sm"><span className="w-3 h-3 rounded-sm" style={{ background: p.color }} />{p.label}<b className="ml-1">{p.value}</b></div>)}</div>
    </div>
  )
}
