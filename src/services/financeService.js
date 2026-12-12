import { load } from './storageService'
import { sum, monthKey } from '../utils/format'
import { allLedgers, ledgerFor } from './feeService'
import { today } from './dataService'

export function financeSummary(year) {
  const led = allLedgers(year)
  const receipts = load('feeReceipts')
  const t = today()
  const totalFees = sum(led, (x) => x.ledger.total)
  const discounts = sum(led, (x) => x.ledger.discount)
  const collected = sum(receipts, (r) => r.amount)
  const pending = sum(led, (x) => Math.max(0, x.ledger.outstanding))
  const otherIncome = sum(load('income'), (i) => i.amount)
  const opExp = sum(load('expenses'), (e) => e.amount)
  const payrollPaid = sum(load('payroll').filter((p) => p.status === 'Paid'), (p) => p.net)
  const maintenance = sum(load('maintenance'), (m) => m.cost)
  const fuel = sum(load('fuelRecords'), (f) => f.amount)
  const totalExpenses = opExp + payrollPaid + maintenance + fuel
  return {
    totalFees, discounts, collected, pending, otherIncome, opExp, payrollPaid, maintenance, fuel, totalExpenses,
    todayCollection: sum(receipts.filter((r) => r.date === t), (r) => r.amount),
    monthCollection: sum(receipts.filter((r) => monthKey(r.date) === monthKey(t)), (r) => r.amount),
    net: collected + otherIncome - totalExpenses,
  }
}
// monthly income/expense series keyed yyyy-MM
export function monthlySeries() {
  const m = {}
  const g = (k) => (m[k] ||= { month: k, collection: 0, other: 0, expense: 0, payroll: 0, transport: 0 })
  load('feeReceipts').forEach((r) => (g(monthKey(r.date)).collection += r.amount))
  load('income').forEach((r) => (g(monthKey(r.date)).other += r.amount))
  load('expenses').forEach((r) => (g(monthKey(r.date)).expense += r.amount))
  load('payroll').filter((p) => p.status === 'Paid').forEach((p) => (g(monthKey(p.paymentDate || p.month)).payroll += p.net))
  load('maintenance').forEach((r) => (g(monthKey(r.serviceDate)).transport += r.cost))
  load('fuelRecords').forEach((r) => (g(monthKey(r.date)).transport += r.amount))
  return Object.values(m).sort((a, b) => a.month.localeCompare(b.month))
}
export { ledgerFor }
