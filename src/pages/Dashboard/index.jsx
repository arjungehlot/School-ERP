import { useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import KPISection from '../../components/dashboard/KPISection'
import ChartsSection from '../../components/dashboard/ChartsSection'
import DashboardWidgets from '../../components/dashboard/DashboardWidgets'
import { dashboardData } from '../../services/dashboardService'
import { useDb } from '../../services/dataService'
import { fdate } from '../../utils/format'
import { useCan } from '../../hooks/usePermission'

export default function Dashboard() {
  const db = useDb(['academicYears', 'settings', 'students', 'feeReceipts', 'attendance', 'studentFees', 'results', 'transportAssignments', 'admissions', 'auditLogs', 'employees', 'feeInvoices', 'discounts', 'vehicles', 'maintenance', 'fuelRecords', 'expenses', 'income', 'payroll'])
  const [year, setYear] = useState(db.settings.currentYear)
  const [month, setMonth] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const d = dashboardData({ year, month, from: range.from, to: range.to })
  const months = Array.from({ length: 12 }, (_, i) => { const k = `${i < 9 ? 2026 : 2027}-${String((i + 3) % 12 + 1).padStart(2, '0')}`; return k })
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><h1 className="text-[17px] font-semibold text-navy-800">School Overview</h1><p className="text-xs text-slate-500">Live metrics calculated from application data · attendance as of {fdate(d.refDate)}</p></div>
        <div className="flex flex-wrap items-center gap-1.5">
          <select className="input !h-7 w-28 !text-xs" value={year} onChange={(e) => setYear(e.target.value)}>{db.academicYears.map((a) => <option key={a.id} value={a.name}>AY {a.name}</option>)}</select>
          <select className="input !h-7 w-28 !text-xs" value={month} onChange={(e) => setMonth(e.target.value)}><option value="">This month</option>{months.map((m) => <option key={m} value={m}>{format(parseISO(m + '-01'), 'MMM yyyy')}</option>)}</select>
          <input type="date" className="input !h-7 w-32 !text-xs" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} title="From date" />
          <input type="date" className="input !h-7 w-32 !text-xs" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} title="To date" />
          {(month || range.from || range.to || year !== db.settings.currentYear) && <button className="btn-ghost btn-sm" onClick={() => { setMonth(''); setRange({ from: '', to: '' }); setYear(db.settings.currentYear) }}><RotateCcw size={11} />Reset</button>}
        </div>
      </div>
      <KPISection k={d.kpi} />
      <ChartsSection c={d.charts} />
      <DashboardWidgets w={d.widgets} refDate={d.refDate} />
    </div>
  )
}
