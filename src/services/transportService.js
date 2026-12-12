import { load, save } from './storageService'
import { add, update, uid, log, today } from './dataService'

export const activeAssignments = () => load('transportAssignments').filter((a) => a.status === 'Active')
export function occupancy(busId) { return activeAssignments().filter((a) => a.busId === busId).length }
export function busOfRoute(routeId) { return load('routes').find((r) => r.id === routeId)?.busId || '' }

// Assign student to route/stop, enforcing bus capacity. Keeps students.json in sync.
export function assignStudent(studentId, routeId, stopId, { assignmentId } = {}) {
  const route = load('routes').find((r) => r.id === routeId); if (!route) throw new Error('Select a route')
  const stop = load('stops').find((s) => s.id === stopId); if (!stop || stop.routeId !== routeId) throw new Error('Select a stop that belongs to the route')
  const bus = load('vehicles').find((v) => v.id === route.busId); if (!bus) throw new Error('No bus is assigned to this route')
  const existing = load('transportAssignments').find((a) => a.studentId === studentId && a.status === 'Active')
  const occ = activeAssignments().filter((a) => a.busId === bus.id && a.studentId !== studentId).length
  if (occ >= bus.seatingCapacity) throw new Error(`${bus.busNumber} is full (${occ}/${bus.seatingCapacity}). Choose another route.`)
  const patch = { studentId, routeId, stopId, busId: bus.id, pickupPoint: stop.name, fee: stop.fee, assignmentDate: today(), status: 'Active' }
  let rec
  if (existing) rec = update('transportAssignments', existing.id, patch, { label: 'Transport re-assigned' })
  else rec = add('transportAssignments', { id: uid('TRA'), ...patch })
  update('students', studentId, { transportRequired: true, routeId, stopId }, { silentLog: true })
  return rec
}
export function unassignStudent(studentId) {
  const rows = load('transportAssignments')
  save('transportAssignments', rows.map((a) => (a.studentId === studentId && a.status === 'Active' ? { ...a, status: 'Inactive' } : a)))
  const st = load('students').find((s) => s.id === studentId)
  if (st) update('students', studentId, { transportRequired: false, routeId: '', stopId: '' }, { silentLog: true })
  log('Updated', 'transportAssignments', studentId, 'Transport removed')
}
export function expiryAlerts(withinDays = 30) {
  const out = []; const now = new Date(); now.setHours(0, 0, 0, 0)
  const chk = (label, ref, date) => { if (!date) return; const d = Math.round((new Date(date + 'T00:00:00') - now) / 864e5); if (d <= withinDays) out.push({ label, ref, date, days: d }) }
  load('vehicles').forEach((v) => { chk('Insurance', v.busNumber, v.insuranceExpiry); chk('Fitness Certificate', v.busNumber, v.fitnessExpiry); chk('Permit', v.busNumber, v.permitExpiry); chk('Pollution Certificate', v.busNumber, v.pollutionExpiry) })
  load('drivers').forEach((d) => chk('Driving License', d.name, d.licenseExpiry))
  const veh = Object.fromEntries(load('vehicles').map((v) => [v.id, v]))
  load('maintenance').forEach((m) => chk('Service Due', veh[m.vehicleId]?.busNumber, m.nextServiceDate))
  return out.sort((a, b) => a.days - b.days)
}
