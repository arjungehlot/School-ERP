import { useEffect, useMemo, useState } from 'react'
import { CheckCheck, Save } from 'lucide-react'
import { toast } from 'sonner'
import DataTable from '../../components/common/DataTable'
import { Field } from '../../components/common/FormField'
import { useDb, today } from '../../services/dataService'
import { saveEmployeeAttendance, workingHours, summarize } from '../../services/attendanceService'
import { useCan } from '../../hooks/usePermission'

const ST = ['Present', 'Absent', 'Late', 'Half Day', 'Leave']
export default function EmployeeAttendance({ type }) {
  const db = useDb(['employees', 'employeeAttendance'])
  const can = useCan('attendance'); const [date, setDate] = useState(today()); const [rows, setRows] = useState({})
  const emps = useMemo(() => db.employees.filter((e) => (type === 'Teaching' ? e.type === 'Teaching' : e.type !== 'Teaching') && !['Resigned', 'Terminated'].includes(e.status)), [db.employees, type])
  const existing = useMemo(() => { const m = {}; db.employeeAttendance.forEach((a) => { if (a.date === date) m[a.employeeId] = a }); return m }, [db.employeeAttendance, date])
  useEffect(() => { const m = {}; emps.forEach((e) => { if (existing[e.id]) m[e.id] = { status: existing[e.id].status, checkIn: existing[e.id].checkIn, checkOut: existing[e.id].checkOut } }); setRows(m) }, [date, type, existing])
  const upd = (id, p) => setRows({ ...rows, [id]: { status: 'Present', checkIn: '', checkOut: '', ...rows[id], ...p } })
  const save = () => {
    if (date > today()) return toast.error('Cannot mark attendance for a future date')
    const ents = emps.filter((e) => rows[e.id]?.status).map((e) => ({ employeeId: e.id, ...rows[e.id] }))
    if (!ents.length) return toast.error('Nothing to save')
    for (const x of ents) if (x.checkIn && x.checkOut && x.checkOut <= x.checkIn) return toast.error('Check-out must be after check-in for ' + emps.find((e) => e.id === x.employeeId).name)
    saveEmployeeAttendance(date, ents); toast.success(`Saved attendance for ${ents.length} employees`)
  }
  const month = date.slice(0, 7)
  const monthly = (id) => summarize(db.employeeAttendance.filter((a) => a.employeeId === id && a.date.startsWith(month)))
  const counts = ST.map((s) => [s, emps.filter((e) => rows[e.id]?.status === s).length])
  return (
    <div className="space-y-2">
      <div className="card flex flex-wrap items-end gap-3 p-3"><Field label="Date"><input type="date" className="input w-40" value={date} max={today()} onChange={(e) => setDate(e.target.value)} /></Field>
        <button className="btn-ghost" disabled={!can('add')} onClick={() => { const m = { ...rows }; emps.forEach((e) => (m[e.id] = { status: 'Present', checkIn: m[e.id]?.checkIn || '07:45', checkOut: m[e.id]?.checkOut || '15:30' })); setRows(m) }}><CheckCheck size={14} />Mark all present (07:45–15:30)</button>
        <button className="btn-primary" disabled={!can('add')} onClick={save}><Save size={14} />Save attendance</button>
        <div className="ml-auto flex flex-wrap gap-1.5 text-xs">{counts.map(([s, n]) => <span key={s} className="rounded-full bg-white px-2 py-1 ring-1 ring-slate-200">{s}: <b>{n}</b></span>)}</div></div>
      <DataTable data={emps.map((e) => ({ ...e, ...(() => { const m = monthly(e.id); return { pDays: m.Present, aDays: m.Absent, lDays: m.Late, lvDays: m.Leave, pct: m.pct } })() }))} selectable={false} exportName={`${type}-attendance-${date}`} defaultPageSize={25} filters={[{ key: 'designation', label: 'Designation' }]}
        columns={[{ key: 'id', label: 'Employee ID', type: 'mono' }, { key: 'name', label: 'Employee' }, { key: 'designation', label: 'Designation' },
          { key: 'status', label: 'Status', sortable: false, csv: (r) => rows[r.id]?.status || '', render: (r) => <select disabled={!can('add')} className="h-6 rounded-md border border-slate-200 bg-white px-1 text-xs" value={rows[r.id]?.status || ''} onChange={(e) => upd(r.id, { status: e.target.value })}><option value="">—</option>{ST.map((s) => <option key={s}>{s}</option>)}</select> },
          { key: 'checkIn', label: 'Check-in', sortable: false, noExport: true, render: (r) => <input type="time" disabled={!can('add')} className="h-6 rounded-md border border-slate-200 px-1 text-xs" value={rows[r.id]?.checkIn || ''} onChange={(e) => upd(r.id, { checkIn: e.target.value })} /> },
          { key: 'checkOut', label: 'Check-out', sortable: false, noExport: true, render: (r) => <input type="time" disabled={!can('add')} className="h-6 rounded-md border border-slate-200 px-1 text-xs" value={rows[r.id]?.checkOut || ''} onChange={(e) => upd(r.id, { checkOut: e.target.value })} /> },
          { key: 'hours', label: 'Hours', type: 'number', csv: (r) => workingHours(rows[r.id]?.checkIn, rows[r.id]?.checkOut), render: (r) => workingHours(rows[r.id]?.checkIn, rows[r.id]?.checkOut) || '—' },
          { key: 'pDays', label: 'Present (mo)', type: 'number' }, { key: 'aDays', label: 'Absent (mo)', type: 'number' }, { key: 'lDays', label: 'Late (mo)', type: 'number' }, { key: 'lvDays', label: 'Leave (mo)', type: 'number' }, { key: 'pct', label: 'Att %', type: 'percent' }]} />
    </div>
  )
}
