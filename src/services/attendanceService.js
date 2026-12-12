import { load, save } from './storageService'
import { currentUser, log } from './dataService'
export const STATUSES = ['Present', 'Absent', 'Late', 'Half Day', 'Leave']

export function saveStudentAttendance(date, classId, statusMap) {
  const rows = load('attendance')
  const idx = new Map(rows.map((r, i) => [r.id, i]))
  const next = rows.slice(); const user = currentUser()?.id
  let changed = 0, created = 0
  for (const [studentId, status] of Object.entries(statusMap)) {
    const id = `SA-${studentId}-${date}`
    if (idx.has(id)) {
      const old = next[idx.get(id)]
      if (old.status !== status) { next[idx.get(id)] = { ...old, status, markedBy: user, history: [...(old.history || []), { ts: new Date().toISOString(), from: old.status, to: status, by: currentUser()?.name }] }; changed++ }
    } else { next.push({ id, studentId, classId, date, status, markedBy: user, history: [] }); created++ }
  }
  save('attendance', next)
  log('Attendance', 'attendance', classId, `${date}: ${created} new, ${changed} edited`)
  return { created, changed }
}
export function saveEmployeeAttendance(date, entries) {
  const rows = load('employeeAttendance'); const idx = new Map(rows.map((r, i) => [r.id, i])); const next = rows.slice()
  for (const e of entries) {
    const id = `EA-${e.employeeId}-${date}`
    const rec = { id, employeeId: e.employeeId, date, checkIn: e.checkIn || '', checkOut: e.checkOut || '', status: e.status }
    if (idx.has(id)) next[idx.get(id)] = rec; else next.push(rec)
  }
  save('employeeAttendance', next); log('Attendance', 'employeeAttendance', '', `${entries.length} employee records for ${date}`)
}
export function workingHours(ci, co) { if (!ci || !co) return 0; const [a, b] = ci.split(':').map(Number); const [c, d] = co.split(':').map(Number); return Math.max(0, Math.round(((c * 60 + d - (a * 60 + b)) / 60) * 10) / 10) }
export function summarize(rows) {
  const s = { Present: 0, Absent: 0, Late: 0, 'Half Day': 0, Leave: 0 }
  rows.forEach((r) => (s[r.status] = (s[r.status] || 0) + 1))
  const total = rows.length
  const attended = s.Present + s.Late + s['Half Day'] * 0.5
  return { ...s, total, pct: total ? Math.round((attended / total) * 1000) / 10 : 0 }
}
