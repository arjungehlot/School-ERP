import { load } from './storageService'
import { add, update, uid, nextCode } from './dataService'
export const netSalary = (p) => Math.round((Number(p.basic) || 0) + (Number(p.allowances) || 0) - (Number(p.deductions) || 0) - (Number(p.advance) || 0))
export function generatePayroll(month) {
  const exist = new Set(load('payroll').filter((p) => p.month === month).map((p) => p.employeeId))
  let n = 0
  for (const e of load('employees').filter((e) => e.status !== 'Resigned' && e.status !== 'Terminated')) {
    if (exist.has(e.id)) continue
    const rec = { id: uid('PAY'), employeeId: e.id, month, basic: e.salary, allowances: Math.round(e.salary * 0.2), deductions: Math.round(e.salary * 0.12), advance: 0, paymentDate: '', status: 'Pending' }
    rec.net = netSalary(rec); add('payroll', rec, { silentLog: true }); n++
  }
  return n
}
export const markPaid = (id, date) => update('payroll', id, { status: 'Paid', paymentDate: date }, { label: 'Salary paid' })
export const leaveDays = (from, to) => Math.max(1, Math.round((new Date(to) - new Date(from)) / 864e5) + 1)
export const nextEmployeeId = () => nextCode('employees', 'id', 'EMP-', 3)
