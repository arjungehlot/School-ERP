import { load, save } from './storageService'
import { allLedgers } from './feeService'
import { expiryAlerts } from './transportService'
import { getSettings, uid, today } from './dataService'
import { sum } from '../utils/format'

// notifications = stored ones + live alerts derived from data
export function liveAlerts() {
  const s = getSettings().notifications || {}
  const out = []
  if (s.feeOverdue !== false) {
    const od = allLedgers(getSettings().currentYear).filter((x) => x.ledger.overdue > 0)
    if (od.length) out.push({ id: 'LIVE-fee', type: 'fee', title: `${od.length} students have overdue fees`, message: `Total overdue ₹${sum(od, (x) => x.ledger.overdue).toLocaleString('en-IN')}`, link: '/fees', live: true })
  }
  if (s.documentExpiry !== false) { const a = expiryAlerts(30); if (a.length) out.push({ id: 'LIVE-doc', type: 'transport', title: `${a.length} transport documents / services expiring`, message: a.slice(0, 2).map((x) => `${x.ref}: ${x.label}`).join(', '), link: '/transport', live: true }) }
  if (s.pendingAdmissions !== false) { const n = load('admissions').filter((a) => a.status === 'Pending').length; if (n) out.push({ id: 'LIVE-adm', type: 'admission', title: `${n} admission applications pending`, message: 'Review and enroll applicants', link: '/students', live: true }) }
  if (s.leaveRequests !== false) { const n = load('leaveRecords').filter((a) => a.status === 'Pending').length; if (n) out.push({ id: 'LIVE-lv', type: 'leave', title: `${n} leave requests awaiting approval`, message: 'Open Staff & HR > Leave Management', link: '/hr', live: true }) }
  return out
}
export function markRead(id) { save('notifications', load('notifications').map((n) => (n.id === id ? { ...n, read: true } : n))) }
export function markAllRead() { save('notifications', load('notifications').map((n) => ({ ...n, read: true }))) }
export function pushNotification(title, message, type = 'info') { save('notifications', [{ id: uid('NTF'), title, message, type, date: today(), read: false }, ...load('notifications')].slice(0, 100)) }
