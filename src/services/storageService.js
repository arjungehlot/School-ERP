// Centralised localStorage persistence. Seed JSON = initial data, localStorage = runtime data.
const PREFIX = 'serp_'
const seedModules = import.meta.glob('../data/*.json', { eager: true, import: 'default' })
export const SEED = {}
for (const p in seedModules) SEED[p.split('/').pop().replace('.json', '')] = seedModules[p]
export const COLLECTIONS = Object.keys(SEED)

const clone = (v) => JSON.parse(JSON.stringify(v))
const cache = {}
const versions = {}
let globalVersion = 0
const listeners = new Set()
let quotaWarned = false

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) }
export const getGlobalVersion = () => globalVersion
export const getVersion = (name) => versions[name] || 0

export function load(name) {
  if (cache[name] !== undefined) return cache[name]
  let val
  try {
    const raw = localStorage.getItem(PREFIX + name)
    if (raw) val = JSON.parse(raw)
  } catch (e) { console.warn('Corrupted storage for', name, '- using seed'); try { localStorage.removeItem(PREFIX + name) } catch {} }
  if (val === undefined || val === null) val = clone(SEED[name] ?? [])
  cache[name] = val
  return val
}

export function save(name, value, silent = false) {
  cache[name] = value
  versions[name] = (versions[name] || 0) + 1
  try { localStorage.setItem(PREFIX + name, JSON.stringify(value)) }
  catch (e) { if (!quotaWarned) { quotaWarned = true; console.error('localStorage quota exceeded', e); window.dispatchEvent(new CustomEvent('erp-storage-error')) } }
  if (!silent) { globalVersion++; listeners.forEach((l) => l()) }
}

export function resetCollection(name) {
  try { localStorage.removeItem(PREFIX + name) } catch {}
  cache[name] = clone(SEED[name] ?? [])
  versions[name] = (versions[name] || 0) + 1
  globalVersion++; listeners.forEach((l) => l())
}
export function resetAll() { COLLECTIONS.forEach((n) => { try { localStorage.removeItem(PREFIX + n) } catch {}; cache[n] = clone(SEED[n]); versions[n] = (versions[n] || 0) + 1 }); globalVersion++; listeners.forEach((l) => l()) }
export function clearCollection(name) { save(name, Array.isArray(SEED[name]) ? [] : {}) }

export function exportAll() { const o = {}; COLLECTIONS.forEach((n) => (o[n] = load(n))); return { app: 'school-erp', version: 1, exportedAt: new Date().toISOString(), data: o } }
export function importAll(payload, { merge = false } = {}) {
  const data = payload?.data || payload
  if (!data || typeof data !== 'object') throw new Error('Invalid backup file')
  let n = 0
  for (const k of Object.keys(data)) {
    if (!COLLECTIONS.includes(k)) continue
    if (Array.isArray(SEED[k]) !== Array.isArray(data[k])) continue
    save(k, data[k], true); n++
  }
  globalVersion++; listeners.forEach((l) => l())
  if (!n) throw new Error('No recognised collections in file')
  return n
}
export function storageUsageKB() { let t = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('serp')) t += (localStorage.getItem(k) || '').length } } catch {} return Math.round(t / 1024) }

// manual backups (stored separately)
const BK = 'serp_backups_meta'
export function listBackups() { try { return JSON.parse(localStorage.getItem(BK) || '[]') } catch { return [] } }
export function createBackup(label) {
  const list = listBackups(); const id = 'bk_' + Date.now()
  try {
    localStorage.setItem('serp_bk_' + id, JSON.stringify(exportAll()))
    list.unshift({ id, label: label || 'Manual backup', ts: new Date().toISOString() })
    localStorage.setItem(BK, JSON.stringify(list.slice(0, 5)))
    list.slice(5).forEach((b) => localStorage.removeItem('serp_bk_' + b.id))
    return id
  } catch (e) { throw new Error('Not enough browser storage for a backup. Download a JSON export instead.') }
}
export function restoreBackup(id) { const raw = localStorage.getItem('serp_bk_' + id); if (!raw) throw new Error('Backup not found'); importAll(JSON.parse(raw)) }
export function deleteBackup(id) { localStorage.removeItem('serp_bk_' + id); localStorage.setItem(BK, JSON.stringify(listBackups().filter((b) => b.id !== id))) }
