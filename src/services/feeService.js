import { load, save, getGlobalVersion } from './storageService'
import { add, update, uid, nextCode, getSettings, log, currentUser, today } from './dataService'
import { sum } from '../utils/format'
import { addMonths, format } from 'date-fns'

// ---------- installment plans ----------
export function buildInstallments(total, plan, year = '2026-27', custom = []) {
  const y = parseInt(year.slice(0, 4), 10)
  const mk = (names, dates) => { const n = names.length; const per = Math.floor(total / n); return names.map((name, i) => ({ name, dueDate: dates[i], amount: i === n - 1 ? total - per * (n - 1) : per })) }
  if (plan === 'Yearly') return mk(['Annual'], [`${y}-04-10`])
  if (plan === 'Half-Yearly') return mk(['H1 (Apr-Sep)', 'H2 (Oct-Mar)'], [`${y}-04-10`, `${y}-10-10`])
  if (plan === 'Quarterly') return mk(['Q1 (Apr-Jun)', 'Q2 (Jul-Sep)', 'Q3 (Oct-Dec)', 'Q4 (Jan-Mar)'], [`${y}-04-10`, `${y}-07-10`, `${y}-10-10`, `${y + 1}-01-10`])
  if (plan === 'Monthly') { const names = [], dates = []; for (let i = 0; i < 12; i++) { const d = addMonths(new Date(y, 3, 10), i); names.push(format(d, 'MMM yyyy')); dates.push(format(d, 'yyyy-MM-dd')) } return mk(names, dates) }
  if (custom.length) return custom.map((c) => ({ name: c.name, dueDate: c.dueDate, amount: Number(c.amount) }))
  return mk(['Annual'], [`${y}-04-10`])
}

// ---------- ledger (single source of truth) ----------
// Outstanding = Total Assigned Fee - Approved Discounts - Total Payments
let cache = { v: -1, map: new Map() }
export function ledgerFor(studentId, year) {
  if (cache.v !== getGlobalVersion()) cache = { v: getGlobalVersion(), map: new Map(), idx: null }
  const key = studentId + '|' + (year || '')
  if (cache.map.has(key)) return cache.map.get(key)
  if (!cache.idx) {
    const idx = { sf: new Map(), rc: new Map(), ds: new Map(), inv: new Map() }
    load('studentFees').forEach((f) => idx.sf.set(f.studentId + '|' + f.year, f))
    load('feeReceipts').forEach((r) => { (idx.rc.get(r.studentId) || idx.rc.set(r.studentId, []).get(r.studentId)).push(r) })
    load('discounts').forEach((d) => { if (d.status === 'Approved') (idx.ds.get(d.studentId) || idx.ds.set(d.studentId, []).get(d.studentId)).push(d) })
    load('feeInvoices').forEach((i) => { (idx.inv.get(i.assignmentId) || idx.inv.set(i.assignmentId, []).get(i.assignmentId)).push(i) })
    cache.idx = idx
  }
  const { idx } = cache
  const sf = idx.sf.get(studentId + '|' + year)
  let out
  if (!sf) out = { assigned: false, total: 0, discount: 0, paid: 0, outstanding: 0, installments: [], receipts: [], sf: null }
  else {
    const receipts = (idx.rc.get(studentId) || []).filter((r) => (r.year || sf.year) === sf.year).sort((a, b) => a.date.localeCompare(b.date))
    const discount = sum(idx.ds.get(studentId) || [], (d) => d.amount)
    const paid = sum(receipts, (r) => r.amount)
    let pool = paid + discount
    const todayStr = today()
    const invs = (idx.inv.get(sf.id) || []).sort((a, b) => a.installmentIndex - b.installmentIndex)
    const installments = sf.installments.map((it, k) => {
      const p = Math.min(it.amount, Math.max(0, pool)); pool -= p
      const pending = it.amount - p
      const status = pending <= 0 ? 'Paid' : p > 0 ? (it.dueDate < todayStr ? 'Overdue' : 'Partial') : it.dueDate < todayStr ? 'Overdue' : 'Pending'
      const inv = invs.find((i) => i.installmentIndex === k)
      return { ...it, index: k, paid: p, pending, status, invoiceId: inv?.id, invoiceNo: inv?.invoiceNo }
    })
    const outstanding = sf.total - discount - paid
    out = { assigned: true, sf, total: sf.total, discount, paid, outstanding, advance: outstanding < 0 ? -outstanding : 0, installments, receipts, overdue: sum(installments.filter((i) => i.status === 'Overdue'), (i) => i.pending) }
  }
  cache.map.set(key, out)
  return out
}
export const currentYear = () => getSettings().currentYear

// ---------- assignment ----------
export function feeItemsFor(student, year) {
  const cls = load('classes').find((c) => c.id === student.classId)
  const items = load('feeStructures').filter((f) => f.year === year && f.className === cls?.className && f.status !== 'Inactive')
    .filter((f) => f.head !== 'Admission Fee' || (student.admissionDate || '') >= `${year.slice(0, 4)}-04-01`)
    .map((f) => ({ head: f.head, amount: Number(f.amount) }))
  const tr = load('transportAssignments').find((a) => a.studentId === student.id && a.status === 'Active')
  if (tr) items.push({ head: 'Transport Fee', amount: tr.fee * 12 })
  return items
}
export function ensureInvoices(sf) {
  const have = new Set(load('feeInvoices').filter((i) => i.assignmentId === sf.id).map((i) => i.installmentIndex))
  const prefix = getSettings().numbering?.invoicePrefix || 'INV-'
  sf.installments.forEach((it, k) => {
    if (have.has(k)) return
    add('feeInvoices', { id: uid('INV'), invoiceNo: nextCode('feeInvoices', 'invoiceNo', prefix, 5), studentId: sf.studentId, assignmentId: sf.id, installmentIndex: k, installmentName: it.name, issueDate: today(), dueDate: it.dueDate, amount: it.amount }, { silentLog: true })
  })
}
export function assignFees(studentId, year, plan = 'Quarterly', custom = []) {
  const student = load('students').find((s) => s.id === studentId); if (!student) throw new Error('Student not found')
  const items = feeItemsFor(student, year)
  if (!items.length) throw new Error('No fee structure is defined for this class/year')
  const total = sum(items, (i) => i.amount)
  const insts = buildInstallments(total, plan, year, custom)
  if (plan === 'Custom' && Math.abs(sum(insts, (i) => i.amount) - total) > 1) throw new Error(`Custom installments (${sum(insts, (i) => i.amount)}) must equal the total fee (${total})`)
  const cls = load('classes').find((c) => c.id === student.classId)
  const existing = load('studentFees').find((f) => f.studentId === studentId && f.year === year)
  const rec = { studentId, year, className: cls?.className, plan, items, transportFee: items.find((i) => i.head === 'Transport Fee')?.amount || 0, total, installments: insts, status: 'Active' }
  let sf
  if (existing) {
    // keep invoices that already have payments applied; regenerate rest
    sf = update('studentFees', existing.id, rec, { label: 'Fee re-assigned' })
    save('feeInvoices', load('feeInvoices').filter((i) => i.assignmentId !== sf.id))
  } else sf = add('studentFees', { id: uid('SF'), ...rec }, { label: 'Fees assigned to ' + student.name })
  ensureInvoices(sf)
  return sf
}
export function assignAll(year, plan = 'Quarterly') {
  let n = 0
  const have = new Set(load('studentFees').filter((f) => f.year === year).map((f) => f.studentId))
  for (const s of load('students').filter((s) => s.status === 'Active' && !have.has(s.id))) { try { assignFees(s.id, year, plan); n++ } catch {} }
  return n
}

// ---------- payment ----------
export function collectPayment(p) {
  const { studentId, year, date, amount, mode, reference, discount = 0, remarks, receivedBy, advance } = p
  const L = ledgerFor(studentId, year)
  if (!L.assigned) throw new Error('No fees assigned to this student for ' + year)
  const amt = Number(amount) || 0, dsc = Number(discount) || 0
  if (amt <= 0 && dsc <= 0) throw new Error('Enter an amount greater than zero')
  if (!mode) throw new Error('Select a payment mode')
  if (!date) throw new Error('Select a payment date')
  if (dsc < 0 || amt < 0) throw new Error('Amounts cannot be negative')
  if (!advance && amt + dsc > L.outstanding + 0.5) throw new Error(`Amount exceeds outstanding balance (₹${L.outstanding.toLocaleString('en-IN')}). Tick "Record as advance" to allow overpayment.`)
  if (reference) { const dup = load('feeReceipts').find((r) => r.reference && r.reference.toLowerCase() === reference.toLowerCase()); if (dup) throw new Error(`Transaction reference already used on receipt ${dup.receiptNo}`) }
  const first = L.installments.find((i) => i.pending > 0)
  if (dsc > 0) add('discounts', { id: uid('DIS'), studentId, type: 'Concession at collection', percentage: 0, amount: dsc, reason: remarks || 'Discount given at fee collection', status: 'Approved', approvedBy: currentUser()?.name, date }, { silentLog: true })
  if (amt <= 0) return null
  const prefix = getSettings().numbering?.receiptPrefix || 'RCP-'
  const rec = add('feeReceipts', { id: uid('RCP'), receiptNo: nextCode('feeReceipts', 'receiptNo', prefix, 5), studentId, invoiceId: first?.invoiceId || '', year, date, amount: amt, mode, reference: reference || '', remarks: (advance ? 'Advance. ' : '') + (remarks || ''), receivedBy: receivedBy || currentUser()?.name }, { label: `Receipt ${amt}` })
  return rec
}
export function approveDiscount(id, status) { return update('discounts', id, { status, approvedBy: status === 'Approved' ? currentUser()?.name : '' }, { label: 'Discount ' + status }) }

// all student rows with ledger (for dashboards / pending dues)
export function allLedgers(year) {
  return load('students').map((s) => ({ student: s, ledger: ledgerFor(s.id, year) })).filter((x) => x.ledger.assigned)
}
