import { load } from './storageService'
import { sum, pct, monthKey } from '../utils/format'
import { allLedgers } from './feeService'
import { classMap, examSummary } from './academicService'
import { summarize } from './attendanceService'
import { occupancy, expiryAlerts } from './transportService'
import { monthlySeries } from './financeService'
import { today } from './dataService'
import { format, subMonths, parseISO } from 'date-fns'

export function dashboardData({ year, month, from, to }) {
  const t = today()
  const students = load('students'), classes = load('classes'), cmap = classMap()
  const active = students.filter((s) => s.status === 'Active')
  const emps = load('employees')
  const att = load('attendance')
  const dates = [...new Set(att.map((a) => a.date))].sort()
  const refDate = dates.includes(t) ? t : dates.filter((d) => d <= t).pop() || dates[dates.length - 1]
  const prevDate = dates.filter((d) => d < refDate).pop()
  const todayAtt = summarize(att.filter((a) => a.date === refDate))
  const prevAtt = summarize(att.filter((a) => a.date === prevDate))
  const receipts = load('feeReceipts')
  const inRange = (d) => (!from || d >= from) && (!to || d <= to)
  const selMonth = month || monthKey(t)
  const prevMonthKey = format(subMonths(parseISO(selMonth + '-01'), 1), 'yyyy-MM')
  const monthColl = sum(receipts.filter((r) => monthKey(r.date) === selMonth), (r) => r.amount)
  const prevColl = sum(receipts.filter((r) => monthKey(r.date) === prevMonthKey), (r) => r.amount)
  const led = allLedgers(year)
  const pendingAmt = sum(led, (x) => Math.max(0, x.ledger.outstanding))
  const buses = load('vehicles')
  const exams = load('examinations')
  const upcoming = exams.filter((e) => e.startDate >= t && e.status !== 'Completed').sort((a, b) => a.startDate.localeCompare(b.startDate))
  const admissions = load('admissions')
  const stuMap = Object.fromEntries(students.map((s) => [s.id, s]))
  const md = (d) => (d || '').slice(5)
  const todayMD = t.slice(5)

  // charts
  const orderNames = [...new Set(classes.map((c) => c.className))]
  const enrollment = orderNames.map((cn) => { const cs = active.filter((s) => cmap[s.classId]?.className === cn); return { name: cn.replace('Class ', ''), Boys: cs.filter((s) => s.gender === 'Male').length, Girls: cs.filter((s) => s.gender === 'Female').length } })
  const series = monthlySeries()
  const feeMonths = Array.from({ length: 9 }, (_, i) => { const k = `2026-${String(i + 4).padStart(2, '0')}`; const s = series.find((x) => x.month === k); return { month: format(parseISO(k + '-01'), 'MMM'), key: k, Collected: s?.collection || 0 } }).filter((m) => (!from || m.key >= from.slice(0, 7)) && (!to || m.key <= to.slice(0, 7)))
  const outstanding = orderNames.map((cn) => ({ name: cn.replace('Class ', ''), Pending: Math.round(sum(led.filter((x) => cmap[x.student.classId]?.className === cn), (x) => Math.max(0, x.ledger.outstanding))) }))
  const attTrend = dates.filter(inRange).slice(-14).map((d) => { const s = summarize(att.filter((a) => a.date === d)); return { date: d.slice(5), Present: s.pct, Absent: s.Absent } })
  const dist = classes.map((c) => ({ name: `${c.className.replace('Class ', '')}${c.section}`, Students: active.filter((s) => s.classId === c.id).length }))
  const examIds = exams.filter((e) => e.status === 'Completed').map((e) => e.id)
  const perfData = orderNames.map((cn) => { const o = { name: cn.replace('Class ', '') }; examIds.forEach((id) => { const arr = Object.values(examSummary(id)).filter((x) => x.className === cn); o[exams.find((e) => e.id === id).name.replace(' Examination', '')] = arr.length ? Math.round((sum(arr, (x) => x.pct) / arr.length) * 10) / 10 : 0 }); return o })
  const perfKeys = examIds.map((id) => exams.find((e) => e.id === id).name.replace(' Examination', ''))
  const transport = buses.map((b) => ({ name: b.busNumber, Occupied: occupancy(b.id), Capacity: b.seatingCapacity }))
  const admStats = ['Pending', 'Approved', 'Enrolled', 'Rejected'].map((s) => ({ name: s, value: admissions.filter((a) => a.status === s).length })).filter((x) => x.value)
  const incExp = series.filter((s) => s.month >= '2026-04').map((s) => ({ month: format(parseISO(s.month + '-01'), 'MMM'), Income: s.collection + s.other, Expense: s.expense + s.payroll + s.transport }))

  // widgets
  const todayAbsent = att.filter((a) => a.date === refDate && a.status === 'Absent').map((a) => ({ ...a, name: stuMap[a.studentId]?.name, cls: cmap[a.classId] ? `${cmap[a.classId].className}-${cmap[a.classId].section}` : '', mobile: stuMap[a.studentId]?.parentMobile }))
  const pendingList = led.filter((x) => x.ledger.outstanding > 0).sort((a, b) => b.ledger.overdue - a.ledger.overdue || b.ledger.outstanding - a.ledger.outstanding).slice(0, 25).map((x) => ({ id: x.student.id, name: x.student.name, cls: cmap[x.student.classId]?.className.replace('Class ', 'C') + '-' + cmap[x.student.classId]?.section, due: x.ledger.outstanding, overdue: x.ledger.overdue }))
  const dueDates = {}
  led.forEach((x) => x.ledger.installments.forEach((i) => { if (i.pending > 0 && i.dueDate >= t) { const cn = cmap[x.student.classId]?.className || ''; const o = (dueDates[i.dueDate + '|' + i.name + '|' + cn] ||= { date: i.dueDate, name: i.name, cls: cn, count: 0, amount: 0 }); o.count++; o.amount += i.pending } }))
  const nextBday = (dob) => { if (!dob) return null; const [, m, d] = dob.split('-').map(Number); const ty = Number(t.slice(0, 4)); let dt = new Date(Date.UTC(ty, m - 1, d)); const base = new Date(t + 'T00:00:00Z'); if (dt < base) dt = new Date(Date.UTC(ty + 1, m - 1, d)); return { days: Math.round((dt - base) / 864e5), date: dt.toISOString().slice(0, 10), age: dt.getUTCFullYear() - Number(dob.slice(0, 4)) } }
  const bdays = (list, mk, win = 14) => list.map((x) => ({ x, n: nextBday(x.dob) })).filter((o) => o.n && o.n.days <= win).sort((a, b) => a.n.days - b.n.days).slice(0, 12).map((o) => ({ ...mk(o.x), ...o.n }))
  const recentAdm = [...students].filter((s) => s.admissionDate).sort((a, b) => b.admissionDate.localeCompare(a.admissionDate)).slice(0, 12).map((s) => ({ id: s.id, name: s.name, cls: cmap[s.classId] ? `${cmap[s.classId].className}-${cmap[s.classId].section}` : '', date: s.admissionDate }))
  const recentTx = [...receipts].filter((r) => inRange(r.date)).sort((a, b) => b.date.localeCompare(a.date) || b.receiptNo.localeCompare(a.receiptNo)).slice(0, 15).map((r) => ({ id: r.id, no: r.receiptNo, name: stuMap[r.studentId]?.name, amount: r.amount, date: r.date, mode: r.mode }))
  const busStatus = buses.map((b) => { const r = load('routes').find((x) => x.id === b.routeId); return { id: b.id, bus: b.busNumber, route: r?.name, status: b.status, occ: occupancy(b.id), cap: b.seatingCapacity } })

  return {
    t, refDate, year,
    kpi: {
      students: active.length, teachers: emps.filter((e) => e.type === 'Teaching' && e.status !== 'Resigned').length, staff: emps.filter((e) => e.type !== 'Teaching').length, classes: classes.filter((c) => c.status === 'Active').length,
      attPct: todayAtt.pct, attAbsent: todayAtt.Absent, attTotal: todayAtt.total, attChange: prevAtt.total ? Math.round((todayAtt.pct - prevAtt.pct) * 10) / 10 : null,
      monthColl, collChange: prevColl ? Math.round(((monthColl - prevColl) / prevColl) * 100) : null, pendingAmt, pendingCount: led.filter((x) => x.ledger.outstanding > 0).length,
      activeBuses: buses.filter((b) => b.status === 'Active').length, totalBuses: buses.length, pendingAdm: admissions.filter((a) => a.status === 'Pending').length, upcomingExams: upcoming.length, nextExam: upcoming[0]?.name,
      withdrawn: students.length - active.length, boys: active.filter((s) => s.gender === 'Male').length, girls: active.filter((s) => s.gender === 'Female').length, onLeave: emps.filter((e) => e.status === 'On Leave').length,
      transportStudents: active.filter((s) => s.transportRequired).length,
    },
    charts: { enrollment, feeMonths, outstanding, attTrend, dist, perfData, perfKeys, transport, admStats, incExp },
    widgets: {
      birthdays: bdays(active, (s) => ({ id: s.id, name: s.name, cls: cmap[s.classId] ? `${cmap[s.classId].className}-${cmap[s.classId].section}` : '' })),
      tBirthdays: bdays(emps.filter((e) => e.status !== 'Resigned'), (e) => ({ id: e.id, name: e.name, role: e.designation }), 90),
      absent: todayAbsent, pending: pendingList, dues: Object.values(dueDates).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 12), upcomingExams: upcoming, recentAdm, recentTx, busStatus,
      activities: load('auditLogs').slice(0, 12), expiry: expiryAlerts(30),
    },
  }
}
