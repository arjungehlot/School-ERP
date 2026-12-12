import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Banknote, Coins, Landmark, PiggyBank, Receipt, TrendingDown, Wallet, CalendarDays } from 'lucide-react'
import StatCard from '../../components/common/StatCard'
import DataTable from '../../components/common/DataTable'
import { useDb } from '../../services/dataService'
import { financeSummary, monthlySeries } from '../../services/financeService'
import { inr, inrShort, sum } from '../../utils/format'
import { format, parseISO } from 'date-fns'

export default function FinReports() {
  const db = useDb(['settings', 'studentFees', 'feeReceipts', 'discounts', 'expenses', 'income', 'payroll', 'maintenance', 'fuelRecords'])
  const f = financeSummary(db.settings.currentYear)
  const series = monthlySeries().filter((s) => s.month >= '2026-04').map((s) => ({ ...s, month: format(parseISO(s.month + '-01'), 'MMM yy'), key: s.month, Income: s.collection + s.other, Expenses: s.expense + s.payroll + s.transport, Net: s.collection + s.other - s.expense - s.payroll - s.transport }))
  const cats = useMemo(() => { const m = {}; db.expenses.forEach((e) => (m[e.category] = (m[e.category] || 0) + e.amount)); m['Salaries (payroll paid)'] = f.payrollPaid; m['Transport maintenance'] = f.maintenance; m['Transport fuel'] = f.fuel; return Object.entries(m).map(([category, amount]) => ({ id: category, category, amount, share: Math.round((amount / f.totalExpenses) * 1000) / 10 })).sort((a, b) => b.amount - a.amount) }, [db, f.totalExpenses])
  const cards = [
    { label: 'Total Fees Assigned', value: inrShort(f.totalFees), hint: `Net of discounts ${inrShort(f.totalFees - f.discounts)}`, icon: Landmark, tone: 'blue' }, { label: 'Total Collected', value: inrShort(f.collected), hint: 'All receipts', icon: Banknote, tone: 'green' },
    { label: 'Pending Fees', value: inrShort(f.pending), hint: 'Outstanding balance', icon: Wallet, tone: 'rose' }, { label: "Today's Collection", value: inrShort(f.todayCollection), hint: 'Receipts dated today', icon: CalendarDays, tone: 'teal' },
    { label: 'Monthly Collection', value: inrShort(f.monthCollection), hint: 'Current month', icon: Receipt, tone: 'indigo' }, { label: 'Total Expenses', value: inrShort(f.totalExpenses), hint: 'Incl. payroll, fuel, maintenance', icon: TrendingDown, tone: 'orange' },
    { label: 'Other Income', value: inrShort(f.otherIncome), hint: 'Non-fee income', icon: Coins, tone: 'violet' }, { label: 'Net Financial Position', value: inrShort(f.net), hint: 'Collections + income − expenses', icon: PiggyBank, tone: f.net >= 0 ? 'green' : 'rose' },
  ]
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">{cards.map((c, i) => <StatCard key={c.label} {...c} delay={i} />)}</div>
      <div className="grid grid-cols-1 gap-2.5 xl:grid-cols-3">
        <div className="card p-3 xl:col-span-2"><h3 className="mb-1 text-[13px] font-semibold text-navy-800">Monthly Income vs Expenses</h3><div style={{ height: 230 }}><ResponsiveContainer><BarChart data={series} margin={{ left: -8, right: 4 }}><CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#eef2f6" /><XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} /><YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={(v) => inrShort(v).replace('₹', '')} /><Tooltip formatter={(v) => inrShort(v)} contentStyle={{ fontSize: 11, borderRadius: 8 }} /><Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="Income" fill="#0b9a74" radius={[3, 3, 0, 0]} /><Bar dataKey="Expenses" fill="#233b63" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="card p-3"><h3 className="mb-2 text-[13px] font-semibold text-navy-800">Position summary</h3>{[['Fee collections', f.collected], ['Other income', f.otherIncome], ['Operating expenses', -f.opExp], ['Payroll paid', -f.payrollPaid], ['Transport costs', -(f.maintenance + f.fuel)], ['Net position', f.net]].map(([k, v], i, a) => <p key={k} className={`flex justify-between py-1.5 text-sm ${i === a.length - 1 ? 'border-t border-slate-200 font-bold text-navy-800' : 'border-b border-slate-50 text-slate-600'}`}><span>{k}</span><span className={v < 0 ? 'text-rose-600' : ''}>{inr(v)}</span></p>)}</div>
      </div>
      <h3 className="text-[13px] font-semibold text-navy-800">Monthly financial summary</h3>
      <DataTable data={series.map((s) => ({ ...s, id: s.key }))} selectable={false} exportName="monthly-financial-summary" defaultSort={{ id: 'key', desc: false }} pageSizes={[10, 25]}
        columns={[{ key: 'month', label: 'Month', sortValue: (r) => r.key }, { key: 'collection', label: 'Fee Collection', type: 'currency' }, { key: 'other', label: 'Other Income', type: 'currency' }, { key: 'expense', label: 'Operating Expenses', type: 'currency' }, { key: 'payroll', label: 'Payroll', type: 'currency' }, { key: 'transport', label: 'Transport', type: 'currency' }, { key: 'Net', label: 'Net', type: 'currency' }]} />
      <h3 className="text-[13px] font-semibold text-navy-800">Expense breakdown</h3>
      <DataTable data={cats} selectable={false} exportName="expense-breakdown" columns={[{ key: 'category', label: 'Category' }, { key: 'amount', label: 'Amount', type: 'currency' }, { key: 'share', label: 'Share of Expenses', type: 'percent' }]} />
    </div>
  )
}
