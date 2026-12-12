import { useMemo, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import DataTable from '../../components/common/DataTable'
import { Combobox, Field } from '../../components/common/FormField'
import EmptyState from '../../components/common/EmptyState'
import { useCan } from '../../hooks/usePermission'
import { useDb } from '../../services/dataService'
import { REPORTS, REPORT_GROUPS, runReport } from '../../services/reportService'
import { CLASS_NAMES } from '../../utils/fieldHelpers'
import { inr } from '../../utils/format'
import { Lock } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'

const ALL = ['students', 'classes', 'employees', 'attendance', 'employeeAttendance', 'feeReceipts', 'studentFees', 'discounts', 'feeInvoices', 'expenses', 'income', 'payroll', 'leaveRecords', 'vehicles', 'drivers', 'routes', 'stops', 'transportAssignments', 'maintenance', 'fuelRecords', 'results', 'examinations', 'subjects', 'promotions', 'admissions', 'timetable', 'settings', 'departments']
export default function Reports() {
  const can = useCan('reports'); const db = useDb(ALL)
  const [sp, setSp] = useSearchParams(); const id = sp.get('r') || 'student-master'
  const def = REPORTS.find((r) => r.id === id) || REPORTS[0]
  const [f, setF] = useState({ year: '', className: '', section: '', from: '', to: '' })
  const rows = useMemo(() => {
    let r = runReport(def, { from: f.from, to: f.to })
    if (f.year && !def.noClass) r = r.filter((x) => !x.year || x.year === f.year)
    if (f.className && !def.noClass) r = r.filter((x) => x.className === f.className)
    if (f.section && !def.noClass) r = r.filter((x) => x.section === f.section)
    if (def.dateField && !def.noDateFilter) { if (f.from) r = r.filter((x) => (x[def.dateField] || '') >= f.from); if (f.to) r = r.filter((x) => (x[def.dateField] || '') <= f.to) }
    return r
  }, [def, f, db])
  const cols = def.cols.map(([key, label, type]) => ({ key, label, type }))
  if (!can('view')) return <EmptyState icon={Lock} title="Access restricted" hint="Switch role to view reports." />
  const total = def.sumKey ? rows.reduce((a, r) => a + (Number(r[def.sumKey]) || 0), 0) : null
  const years = [...new Set(db.students.map((s) => s.year))]
  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle={`${REPORTS.length} reports · filter, sort, search, export CSV or print`} icon={BarChart3} />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[210px_1fr]">
        <div className="card h-fit overflow-hidden lg:sticky lg:top-0">{REPORT_GROUPS.map((g, gi) => (<div key={g}><p className="bg-slate-50 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">{g}</p>{REPORTS.filter((r) => r.group === gi).map((r) => <button key={r.id} onClick={() => setSp({ r: r.id })} className={`block w-full border-l-2 px-3 py-1.5 text-left text-[12.5px] ${r.id === def.id ? 'border-brand-600 bg-brand-50 font-medium text-brand-700' : 'border-transparent text-slate-600 hover:bg-slate-50'}`}>{r.title}</button>)}</div>))}</div>
        <div className="min-w-0 space-y-2">
          <div className="card flex flex-wrap items-end gap-2.5 p-3"><h2 className="mr-auto self-center text-[15px] font-semibold text-navy-800">{def.title}</h2>
            {!def.noClass && <><div className="w-28"><Field label="Academic Year"><Combobox value={f.year} onChange={(v) => setF({ ...f, year: v })} options={years} placeholder="All" /></Field></div>
              <div className="w-28"><Field label="Class"><Combobox value={f.className} onChange={(v) => setF({ ...f, className: v })} options={CLASS_NAMES} placeholder="All" /></Field></div>
              <div className="w-24"><Field label="Section"><Combobox value={f.section} onChange={(v) => setF({ ...f, section: v })} options={['A', 'B', 'C', 'D']} placeholder="All" /></Field></div></>}
            <Field label="From"><input type="date" className="input w-36" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></Field><Field label="To"><input type="date" className="input w-36" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></Field>
            {(f.year || f.className || f.section || f.from || f.to) && <button className="btn-ghost" onClick={() => setF({ year: '', className: '', section: '', from: '', to: '' })}>Reset</button>}</div>
          <DataTable key={def.id} data={rows} columns={cols} selectable={false} exportName={def.id} title={def.title} printTitle={def.title} defaultPageSize={25} toolbar={total !== null ? <span className="rounded-lg bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700">Total {inr(total)}</span> : null} height="calc(100vh - 340px)" />
        </div>
      </div>
    </div>
  )
}
