import { useEffect, useMemo, useState } from 'react'
import { CheckCheck, History, Save, UserX } from 'lucide-react'
import { toast } from 'sonner'
import DataTable from '../../components/common/DataTable'
import RightDrawer from '../../components/common/RightDrawer'
import { Combobox, Field } from '../../components/common/FormField'
import { useDb, today } from '../../services/dataService'
import { saveStudentAttendance } from '../../services/attendanceService'
import { useCan } from '../../hooks/usePermission'
import { fdate } from '../../utils/format'

const OPT = [['Present', 'P', 'bg-emerald-500'], ['Absent', 'A', 'bg-rose-500'], ['Late', 'L', 'bg-amber-500'], ['Half Day', 'H', 'bg-orange-500'], ['Leave', 'Lv', 'bg-sky-500']]
export default function StudentAttendance() {
  const db = useDb(['classes', 'students', 'attendance', 'academicYears', 'settings'])
  const can = useCan('attendance')
  const [year, setYear] = useState(db.settings.currentYear); const [date, setDate] = useState(today()); const [cn, setCn] = useState(db.classes[0]?.className); const [sec, setSec] = useState('A')
  const [map, setMap] = useState({}); const [sel, setSel] = useState({}); const [hist, setHist] = useState(null)
  const cls = db.classes.find((c) => c.className === cn && c.section === sec)
  const students = useMemo(() => db.students.filter((s) => s.classId === cls?.id && s.status === 'Active').sort((a, b) => a.rollNumber - b.rollNumber), [db.students, cls])
  const existing = useMemo(() => { const m = {}; db.attendance.forEach((a) => { if (a.date === date && a.classId === cls?.id) m[a.studentId] = a }); return m }, [db.attendance, date, cls])
  useEffect(() => { const m = {}; students.forEach((s) => { if (existing[s.id]) m[s.id] = existing[s.id].status }); setMap(m); setSel({}) }, [cls?.id, date])
  const sections = [...new Set(db.classes.filter((c) => c.className === cn).map((c) => c.section))]
  const marked = students.filter((s) => map[s.id]).length; const isEdit = Object.keys(existing).length > 0
  const count = (st) => students.filter((s) => map[s.id] === st).length
  const set = (id, st) => setMap({ ...map, [id]: st })
  const save = () => {
    if (!cls) return toast.error('Select class and section')
    if (!marked) return toast.error('Mark attendance for at least one student')
    if (date > today()) return toast.error('Cannot mark attendance for a future date')
    const payload = {}; students.forEach((s) => map[s.id] && (payload[s.id] = map[s.id]))
    const r = saveStudentAttendance(date, cls.id, payload); toast.success(`Attendance saved · ${r.created} new, ${r.changed} edited`)
  }
  const selIds = students.filter((s) => sel[s.id]).map((s) => s.id)
  return (
    <div className="space-y-2">
      <div className="card grid grid-cols-2 items-end gap-2.5 p-3 md:grid-cols-6">
        <Field label="Academic Year"><Combobox clearable={false} value={year} onChange={setYear} options={db.academicYears.map((a) => a.name)} /></Field>
        <Field label="Date"><input type="date" className="input" value={date} max={today()} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Class"><Combobox clearable={false} value={cn} onChange={(v) => { setCn(v); setSec('A') }} options={[...new Set(db.classes.map((c) => c.className))]} /></Field>
        <Field label="Section"><Combobox clearable={false} value={sec} onChange={setSec} options={sections} /></Field>
        <div className="col-span-2 flex gap-2"><button className="btn-ghost" disabled={!can('add')} onClick={() => { const m = { ...map }; students.forEach((s) => (m[s.id] = 'Present')); setMap(m) }}><CheckCheck size={14} />Mark all present</button><button className="btn-primary" disabled={!can('add') || !marked} onClick={save}><Save size={14} />{isEdit ? 'Update' : 'Save'} attendance</button></div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">{OPT.map(([n, , c]) => <span key={n} className="flex items-center gap-1 rounded-full bg-white px-2 py-1 ring-1 ring-slate-200"><span className={`h-2 w-2 rounded-full ${c}`} />{n}: <b>{count(n)}</b></span>)}<span className="rounded-full bg-white px-2 py-1 ring-1 ring-slate-200">Unmarked: <b>{students.length - marked}</b></span>{isEdit && <span className="rounded-full bg-amber-50 px-2 py-1 text-amber-700 ring-1 ring-amber-200">Attendance exists for {fdate(date)} — edits are recorded in history</span>}</div>
      <DataTable data={students} selectable={false} exportName={`attendance-${cn}-${sec}-${date}`} defaultPageSize={50} pageSizes={[25, 50, 100]} searchPlaceholder="Search student…"
        toolbar={<button className="btn-ghost" disabled={!selIds.length || !can('add')} onClick={() => { const m = { ...map }; selIds.forEach((i) => (m[i] = 'Absent')); setMap(m); setSel({}) }}><UserX size={14} />Mark {selIds.length} selected absent</button>}
        columns={[{ key: 'sel', label: '', sortable: false, noExport: true, render: (r) => <input type="checkbox" className="rounded border-slate-300 text-brand-600" checked={!!sel[r.id]} onChange={(e) => setSel({ ...sel, [r.id]: e.target.checked })} /> }, { key: 'rollNumber', label: 'Roll', type: 'number' }, { key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'name', label: 'Student Name' }, { key: 'parentMobile', label: 'Parent Mobile', type: 'mono' },
          { key: 'status', label: 'Status', sortable: false, csv: (r) => map[r.id] || '', render: (r) => <div className="flex gap-1">{OPT.map(([n, short, c]) => <button key={n} disabled={!can('add')} title={n} onClick={() => set(r.id, n)} className={`h-6 min-w-7 rounded-md px-1.5 text-[11px] font-semibold transition ${map[r.id] === n ? `${c} text-white shadow` : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>{short}</button>)}</div> },
          { key: 'history', label: 'History', sortable: false, noExport: true, render: (r) => existing[r.id]?.history?.length ? <button className="flex items-center gap-1 text-[11px] text-amber-600 hover:underline" onClick={() => setHist(existing[r.id])}><History size={12} />{existing[r.id].history.length} edit(s)</button> : <span className="text-slate-300">—</span> }]} />
      <RightDrawer open={!!hist} onClose={() => setHist(null)} title="Attendance edit history" subtitle={hist && db.students.find((s) => s.id === hist.studentId)?.name} recordId={hist?.date} width={420}>
        {hist && <ol className="space-y-2.5 border-l border-slate-200 pl-4">{hist.history.map((h, i) => <li key={i} className="relative"><span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-amber-500" /><p className="text-sm">{h.from} → <b>{h.to}</b></p><p className="text-[11px] text-slate-400">{h.by} · {new Date(h.ts).toLocaleString('en-IN')}</p></li>)}</ol>}
      </RightDrawer>
    </div>
  )
}
