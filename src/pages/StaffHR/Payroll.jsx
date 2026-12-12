import { useState } from 'react'
import { BadgeCheck, Cog } from 'lucide-react'
import { toast } from 'sonner'
import CrudPage from '../../components/common/CrudPage'
import { useDb, today } from '../../services/dataService'
import { load } from '../../services/storageService'
import { generatePayroll, markPaid, netSalary } from '../../services/hrService'
import { employeeField, MONTHS_OPT } from '../../utils/fieldHelpers'
import { inr, sum } from '../../utils/format'
import { format, parseISO } from 'date-fns'
import { Combobox } from '../../components/common/FormField'

export default function Payroll() {
  const db = useDb(['employees', 'payroll']); const em = Object.fromEntries(db.employees.map((e) => [e.id, e]))
  const [month, setMonth] = useState('2026-12')
  const pending = db.payroll.filter((p) => p.status === 'Pending')
  return (<div className="space-y-2">
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{[['Records', db.payroll.length], ['Paid (net)', inr(sum(db.payroll.filter((p) => p.status === 'Paid'), (p) => p.net))], ['Pending (net)', inr(sum(pending, (p) => p.net))], ['Monthly payroll (active)', inr(sum(db.employees.filter((e) => e.status === 'Active'), (e) => e.salary * 1.08))]].map(([k, v]) => <div key={k} className="card p-2.5"><p className="text-[11px] text-slate-400">{k}</p><p className="text-lg font-bold text-navy-800">{v}</p></div>)}</div>
    <CrudPage module="hr" title="Payroll" singular="Payroll Record" collection="payroll" exportName="payroll" dateField="paymentDate" defaultSort={{ id: 'month', desc: true }}
      transform={(rows) => rows.map((p) => ({ ...p, employee: em[p.employeeId]?.name, designation: em[p.employeeId]?.designation, monthLabel: format(parseISO(p.month + '-01'), 'MMM yyyy') }))}
      columns={[{ key: 'employee', label: 'Employee' }, { key: 'designation', label: 'Designation' }, { key: 'monthLabel', label: 'Salary Month', sortValue: (r) => r.month }, { key: 'basic', label: 'Basic', type: 'currency' }, { key: 'allowances', label: 'Allowances', type: 'currency' }, { key: 'deductions', label: 'Deductions', type: 'currency' }, { key: 'advance', label: 'Advance', type: 'currency' }, { key: 'net', label: 'Net Salary', type: 'currency' }, { key: 'paymentDate', label: 'Payment Date', type: 'date' }, { key: 'status', label: 'Status', type: 'badge' }]}
      filters={[{ key: 'monthLabel', label: 'Month' }, { key: 'status', label: 'Status' }, { key: 'employee', label: 'Employee' }, { key: 'designation', label: 'Designation' }]}
      fields={[employeeField('employeeId', 'Employee', { section: 'Salary' }), { name: 'month', label: 'Salary Month', type: 'select', options: MONTHS_OPT.map((m) => ({ value: m, label: format(parseISO(m + '-01'), 'MMM yyyy') })), required: true, default: '2026-12', section: 'Salary' }, { name: 'basic', label: 'Basic Salary', type: 'number', min: 0, required: true, section: 'Salary', hint: 'Net = Basic + Allowances − Deductions − Advance (auto-calculated)' }, { name: 'allowances', label: 'Allowances', type: 'number', min: 0, default: 0, section: 'Salary' }, { name: 'deductions', label: 'Deductions', type: 'number', min: 0, default: 0, section: 'Salary' }, { name: 'advance', label: 'Advance Recovery', type: 'number', min: 0, default: 0, section: 'Salary' }, { name: 'status', label: 'Payment Status', type: 'select', options: ['Pending', 'Paid', 'On Hold'], default: 'Pending', required: true, section: 'Payment' }, { name: 'paymentDate', label: 'Payment Date', type: 'date', section: 'Payment', validate: (v, d) => (d.status === 'Paid' && !v ? 'Required when paid' : '') }]}
      beforeSave={(r) => { if (load('payroll').some((p) => p.id !== r.id && p.employeeId === r.employeeId && p.month === r.month)) throw new Error('Payroll for this employee and month already exists'); r.net = netSalary(r); if (r.net < 0) throw new Error('Net salary cannot be negative'); return r }}
      toolbar={<div className="flex items-center gap-1.5"><div className="w-32"><Combobox clearable={false} value={month} onChange={setMonth} options={MONTHS_OPT.map((m) => ({ value: m, label: format(parseISO(m + '-01'), 'MMM yyyy') }))} /></div><button className="btn-ghost" onClick={() => { const n = generatePayroll(month); toast[n ? 'success' : 'info'](n ? `Generated payroll for ${n} employees` : 'Payroll already exists for all employees') }}><Cog size={14} />Generate</button></div>}
      bulkActions={[{ label: 'Mark paid', icon: BadgeCheck, onClick: (rows) => { rows.filter((r) => r.status !== 'Paid').forEach((r) => markPaid(r.id, today())); toast.success('Marked as paid') } }]}
      rowActions={[{ icon: BadgeCheck, label: 'Mark paid', tone: 'success', show: (r) => r.status !== 'Paid', onClick: (r) => { markPaid(r.id, today()); toast.success('Salary marked as paid') } }]} />
  </div>)
}
