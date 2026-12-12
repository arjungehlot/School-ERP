import { useSyncExternalStore, useCallback } from 'react'
import { load, save, subscribe, getGlobalVersion } from './storageService'
import { format } from 'date-fns'

export const getAll = (name) => load(name)
export const getById = (name, id) => load(name).find((r) => r.id === id)
export const getSettings = () => load('settings')
export const saveSettings = (patch) => save('settings', { ...load('settings'), ...patch })
export const today = () => format(new Date(), 'yyyy-MM-dd')

export function uid(prefix = 'ID') { return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}` }

// next sequential code e.g. nextCode('students','admissionNo','ADM-2026-',4)
export function nextCode(collection, field, prefix, width = 4) {
  let max = 0
  for (const r of load(collection)) {
    const v = String(r[field] || '')
    if (v.startsWith(prefix)) { const n = parseInt(v.slice(prefix.length).replace(/\D/g, ''), 10); if (n > max) max = n }
  }
  return prefix + String(max + 1).padStart(width, '0')
}

export function currentUser() {
  const s = getSettings(); const u = load('users').find((x) => x.id === s.currentUserId) || load('users')[0]
  return u
}
export function log(action, entity, entityId, label) {
  const logs = load('auditLogs')
  const entry = { id: uid('LOG'), ts: new Date().toISOString(), user: currentUser()?.name || 'System', action, entity, entityId: entityId || '', label: label || '' }
  save('auditLogs', [entry, ...logs].slice(0, 600), true)
}

export function add(collection, row, { label, silentLog } = {}) {
  const rows = load(collection)
  const rec = { ...row, id: row.id || uid(collection.slice(0, 3).toUpperCase()) }
  if (rows.some((r) => r.id === rec.id)) throw new Error('Duplicate ID ' + rec.id)
  save(collection, [rec, ...rows])
  if (!silentLog) log('Created', collection, rec.id, label || rec.name || rec.title || rec.id)
  return rec
}
export function update(collection, id, patch, { label, silentLog } = {}) {
  const rows = load(collection); let out
  save(collection, rows.map((r) => (r.id === id ? (out = { ...r, ...patch }) : r)))
  if (!silentLog) log('Updated', collection, id, label || out?.name || out?.title || id)
  return out
}
export function remove(collection, id, label) {
  const rows = load(collection)
  const r = rows.find((x) => x.id === id)
  save(collection, rows.filter((x) => x.id !== id))
  log('Deleted', collection, id, label || r?.name || r?.title || id)
}
export function removeMany(collection, ids) {
  const set = new Set(ids)
  save(collection, load(collection).filter((r) => !set.has(r.id)))
  log('Bulk deleted', collection, '', `${ids.length} records`)
}
export function bulkSet(collection, rows) { save(collection, rows) }

// React hooks
export function useStoreVersion() { return useSyncExternalStore(subscribe, getGlobalVersion) }
export function useCollection(name) {
  useSyncExternalStore(subscribe, getGlobalVersion)
  return load(name)
}
// returns map name->rows for several collections
export function useDb(names) { useSyncExternalStore(subscribe, getGlobalVersion); const o = {}; names.forEach((n) => (o[n] = load(n))); return o }
export function useSettings() { useSyncExternalStore(subscribe, getGlobalVersion); return load('settings') }
export const useCrud = (collection) => {
  const rows = useCollection(collection)
  return { rows, add: useCallback((r, o) => add(collection, r, o), [collection]), update: useCallback((id, p, o) => update(collection, id, p, o), [collection]), remove: useCallback((id, l) => remove(collection, id, l), [collection]) }
}
