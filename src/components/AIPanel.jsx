import { useEffect, useMemo, useState } from 'react'
import { Sparkles, AlertOctagon, ShieldCheck, FileSignature, Scale, MessageSquare, Loader2 } from 'lucide-react'
import { assessVendor, AI_MODEL } from '../lib/ai'
import { useStore } from '../lib/store'
import { Badge } from './ui'

const SEV = { Critical: 'bg-rose-600 text-white', High: 'bg-rose-100 text-rose-700', Medium: 'bg-amber-100 text-amber-700', Low: 'bg-slate-100 text-slate-600' }
const TONE = { red: 'bg-rose-600', amber: 'bg-amber-500', green: 'bg-emerald-600' }
const STAGES = ['Reading 10 verification results', 'Reading uploaded documents (OCR)', 'Checking monitoring signals', 'Mapping to RBI and DPDP obligations', 'Writing assessment']

export default function AIPanel({ v, compact }) {
  const { alerts } = useStore()
  const a = useMemo(() => assessVendor(v, alerts), [v, alerts])
  const [stage, setStage] = useState(0)
  const [typed, setTyped] = useState(0)
  const [open, setOpen] = useState(null)
  useEffect(() => { setStage(0); setTyped(0) }, [v.id])
  useEffect(() => {
    if (stage < STAGES.length) { const t = setTimeout(() => setStage(stage + 1), 450); return () => clearTimeout(t) }
    if (typed < a.summary.length) { const t = setTimeout(() => setTyped(Math.min(a.summary.length, typed + 6)), 12); return () => clearTimeout(t) }
  }, [stage, typed, a.summary.length])
  const thinking = stage < STAGES.length
  const done = !thinking && typed >= a.summary.length

  return (
    <div className="card overflow-hidden border-violet-200">
      <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 bg-gradient-to-r from-violet-600 to-brand-600 text-white">
        <div className="flex items-center gap-2"><Sparkles className="w-5 h-5" /><span className="font-bold text-lg">AI Risk Analyst</span></div>
        <span className="text-xs text-violet-100">{AI_MODEL} · {a.evidenceCount} evidence items</span>
      </div>
      <div className="p-6">
        {thinking ? (
          <div className="space-y-2">{STAGES.map((s, i) => (
            <div key={s} className={`flex items-center gap-2 text-sm ${i < stage ? 'text-emerald-700' : i === stage ? 'text-violet-700' : 'text-slate-300'}`}>
              {i === stage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}{s}
            </div>
          ))}</div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`rounded-lg px-4 py-2 text-white font-bold ${TONE[a.tone]}`}>{a.recommendation}</span>
              <span className="text-sm text-slate-500">Confidence {a.confidence}%</span>
            </div>
            <p className="text-base leading-relaxed text-slate-800">{a.summary.slice(0, typed)}{!done && <span className="inline-block w-2 h-5 bg-violet-500 align-middle ml-0.5 pulse-soft" />}</p>
          </>
        )}

        {done && (
          <div className={`grid ${compact ? '' : 'lg:grid-cols-2'} gap-6 mt-6`}>
            <div>
              <h4 className="font-bold flex items-center gap-2 mb-3"><AlertOctagon className="w-5 h-5 text-rose-600" />Red flags ({a.flags.length})</h4>
              {a.flags.length === 0 && <div className="text-sm text-slate-500">None found.</div>}
              <div className="space-y-2">{a.flags.map((f, i) => (
                <div key={i} className="rounded-lg border p-3">
                  <div className="flex items-center gap-2"><Badge className={SEV[f.severity]}>{f.severity}</Badge><span className="font-semibold text-sm">{f.title}</span></div>
                  <div className="text-sm text-slate-600 mt-1">{f.evidence}</div>
                  <div className="text-xs text-slate-400 mt-1">Evidence: {f.source}</div>
                </div>
              ))}</div>
            </div>
            <div className="space-y-5">
              {a.strengths.length > 0 && <div><h4 className="font-bold flex items-center gap-2 mb-2"><ShieldCheck className="w-5 h-5 text-emerald-600" />Strengths</h4><ul className="space-y-1 text-sm text-slate-700">{a.strengths.map((s) => <li key={s}>• {s}</li>)}</ul></div>}
              {a.conditions.length > 0 && <div><h4 className="font-bold flex items-center gap-2 mb-2"><FileSignature className="w-5 h-5 text-brand-600" />Recommended conditions</h4><ul className="space-y-1 text-sm text-slate-700">{a.conditions.map((s) => <li key={s}>• {s}</li>)}</ul></div>}
              <div><h4 className="font-bold flex items-center gap-2 mb-2"><Scale className="w-5 h-5 text-violet-600" />Regulatory mapping</h4><ul className="space-y-1 text-sm text-slate-700">{a.regs.map((s) => <li key={s}>• {s}</li>)}</ul></div>
              <div>
                <h4 className="font-bold flex items-center gap-2 mb-2"><MessageSquare className="w-5 h-5 text-slate-600" />Ask the analyst</h4>
                <div className="flex flex-wrap gap-2">{a.questions.map((q, i) => <button key={q.q} onClick={() => setOpen(i)} className={`btn text-xs ${open === i ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700 hover:bg-violet-100'}`}>{q.q}</button>)}</div>
                {open !== null && <div className="mt-3 rounded-lg bg-violet-50 p-3 text-sm text-violet-950">{a.questions[open].a}</div>}
              </div>
            </div>
          </div>
        )}
        {done && <div className="text-[11px] text-slate-400 mt-5 border-t pt-3">AI output is advisory. Final decision rests with the human approvers in the maker-checker chain; the assessment is saved to the audit trail.</div>}
      </div>
    </div>
  )
}
