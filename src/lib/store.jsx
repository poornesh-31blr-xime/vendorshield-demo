import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from './supabase'
import { seedVendors, seedAlerts, SEED_VERSION } from './seed'

const Ctx = createContext(null)
const LS = 'vendorshield-demo-v3'
const ls = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
  del: (k) => { try { localStorage.removeItem(k) } catch {} },
}

export function StoreProvider({ children }) {
  const [vendors, setVendors] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState(supabase ? 'cloud' : 'local')
  const [user, setUserState] = useState(() => ls.get(LS + '-user'))

  const setUser = (u) => { setUserState(u); ls.set(LS + '-user', u) }
  const [vendorUser, setVendorUserState] = useState(() => ls.get(LS + '-vendor'))
  const setVendorUser = (id) => { setVendorUserState(id); ls.set(LS + '-vendor', id) }

  const load = useCallback(async () => {
    setLoading(true)
    if (supabase) {
      try {
        const [{ data: v, error: e1 }, { data: a, error: e2 }] = await Promise.all([
          supabase.from('vs_vendors').select('data').order('id'),
          supabase.from('vs_alerts').select('data').order('id'),
        ])
        if (e1 || e2) throw e1 || e2
        if (!v.length || v.find((r) => r.data.id === 'VS-1001')?.data.seedVersion !== SEED_VERSION) {
          await supabase.from('vs_vendors').delete().neq('id', '')
          await supabase.from('vs_alerts').delete().neq('id', '')
          await supabase.from('vs_vendors').upsert(seedVendors.map((x) => ({ id: x.id, data: x })))
          await supabase.from('vs_alerts').upsert(seedAlerts.map((x) => ({ id: x.id, data: x })))
          setVendors(seedVendors); setAlerts(seedAlerts)
        } else {
          setVendors(v.map((r) => r.data)); setAlerts(a.map((r) => r.data))
        }
        setMode('cloud'); setLoading(false); return
      } catch (err) {
        console.warn('Supabase unavailable, using local demo data', err)
        setMode('local')
      }
    }
    const saved = ls.get(LS)
    setVendors(saved?.vendors || seedVendors)
    setAlerts(saved?.alerts || seedAlerts)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    if (!loading && mode === 'local') ls.set(LS, { vendors, alerts })
  }, [vendors, alerts, loading, mode])

  const saveVendor = async (v) => {
    setVendors((list) => (list.some((x) => x.id === v.id) ? list.map((x) => (x.id === v.id ? v : x)) : [...list, v]))
    if (mode === 'cloud') await supabase.from('vs_vendors').upsert({ id: v.id, data: v, updated_at: new Date().toISOString() })
  }
  const saveAlert = async (a) => {
    setAlerts((list) => (list.some((x) => x.id === a.id) ? list.map((x) => (x.id === a.id ? a : x)) : [a, ...list]))
    if (mode === 'cloud') await supabase.from('vs_alerts').upsert({ id: a.id, data: a, updated_at: new Date().toISOString() })
  }
  const resetDemo = async () => {
    if (mode === 'cloud') {
      await supabase.from('vs_vendors').delete().neq('id', '')
      await supabase.from('vs_alerts').delete().neq('id', '')
      await supabase.from('vs_vendors').upsert(seedVendors.map((x) => ({ id: x.id, data: x })))
      await supabase.from('vs_alerts').upsert(seedAlerts.map((x) => ({ id: x.id, data: x })))
    } else ls.del(LS)
    setVendors(seedVendors); setAlerts(seedAlerts)
  }
  const nextId = () => 'VS-' + (Math.max(1000, ...vendors.map((v) => +v.id.slice(3))) + 1)
  const getVendor = (id) => vendors.find((v) => v.id === id)

  return <Ctx.Provider value={{ vendorUser, setVendorUser, vendors, alerts, loading, mode, user, setUser, saveVendor, saveAlert, resetDemo, nextId, getVendor }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
