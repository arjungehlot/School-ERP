import { useMemo, useState } from 'react'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { toast } from 'sonner'
import DataTable from '../../components/common/DataTable'
import { Combobox, Field } from '../../components/common/FormField'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { useDb } from '../../services/dataService'
import { promoteStudents } from '../../services/studentService'
import { useCan } from '../../hooks/usePermission'
import { clsLabel } from '../../utils/fieldHelpers'
import { fdate } from '../../utils/format'
import StatusBadge from '../../components/common/StatusBadge'

export default function Promotion() {
  const db = useDb(['classes', 'students', 'promotions', 'academicYears', 'settings'])
  const can = useCan('students')
  const [fromClass, setFromClass] = useState(''); const [toClass, setToClass] = useState(''); const [toYear, setToYear] = useState('2027-28'); const [result, setResult] = useState('Promoted'); const [picked, setPicked] = useState([]); const [confirm, setConfirm] = useState(false)
  const cm = Object.fromEntries(db.classes.map((c) => [c.id, c]))
  const list = useMemo(() => db.students.filter((s) => s.classId === fromClass && s.status === 'Active').map((s) => ({ ...s, className: cm[s.classId]?.className })), [db.students, fromClass])
  const classOpts = db.classes.map((c) => ({ value: c.id, label: clsLabel(c) }))
  const src = cm[fromClass]
  const suggested = src ? db.classes.find((c) => c.order === src.order + 1 && c.section === src.section) : null
  const history = db.promotions.map((p) => ({ ...p, student: db.students.find((s) => s.id === p.studentId)?.name, from: clsLabel(cm[p.fromClassId] || { className: '—', section: '' }), to: clsLabel(cm[p.toClassId] || { className: '—', section: '' }) })).sort((a, b) => b.date.localeCompare(a.date))
  const run = () => {
    try {
      if (!picked.length) throw new Error('Select at least one student')
      if (result === 'Promoted' && !toClass) throw new Error('Select the destination class')
      promoteStudents(picked, { toClassId: result === 'Promoted' ? toClass : fromClass, toYear, result, remarks: 'Bulk action' })
      toast.success(`${picked.length} student(s) ${result.toLowerCase()}`); setPicked([]); setConfirm(false)
    } catch (e) { toast.error(e.message); setConfirm(false) }
  }
  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy-800"><GraduationCap size={15} className="text-brand-600" />Promote students (individual or bulk)</h3>
        <div className="grid grid-cols-2 items-end gap-2.5 md:grid-cols-5">
          <Field label="From class"><Combobox value={fromClass} onChange={(v) => { setFromClass(v); setPicked([]); const c = cm[v]; const n = c && db.classes.find((x) => x.order === c.order + 1 && x.section === c.section); setToClass(n?.id || '') }} options={classOpts} /></Field>
          <Field label="Action"><Combobox clearable={false} value={result} onChange={setResult} options={['Promoted', 'Detained', 'Passed Out']} /></Field>
          <Field label="To class / section (can change section)"><Combobox value={toClass} onChange={setToClass} options={classOpts} disabled={result !== 'Promoted'} /></Field>
          <Field label="New academic year"><Combobox clearable={false} value={toYear} onChange={setToYear} options={db.academicYears.map((a) => a.name)} /></Field>
          <button className="btn-primary" disabled={!can('edit') || !picked.length} onClick={() => setConfirm(true)}><ArrowRight size={14} />Apply to {picked.length} selected</button>
        </div>
        {suggested && <p className="mt-1.5 text-[11px] text-slate-400">Suggested destination: {clsLabel(suggested)}. Historical class, fee and result records are preserved; new-year fees are assigned automatically.</p>}
      </div>
      {fromClass ? (
        <DataTable data={list} exportName="promotion-list" selectable={false} defaultPageSize={25} searchPlaceholder="Search students in class…"
          toolbar={<><button className="btn-ghost" onClick={() => setPicked(list.map((s) => s.id))}>Select all ({list.length})</button><button className="btn-ghost" onClick={() => setPicked([])}>Clear</button></>}
          columns={[{ key: 'sel', label: '', sortable: false, noExport: true, render: (r) => <input type="checkbox" className="rounded border-slate-300 text-brand-600" checked={picked.includes(r.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, r.id] : picked.filter((x) => x !== r.id))} /> }, { key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'name', label: 'Student' }, { key: 'rollNumber', label: 'Roll', type: 'number' }, { key: 'year', label: 'Current Year' }, { key: 'status', label: 'Status', type: 'badge' }]} />
      ) : <div className="card p-6 text-center text-sm text-slate-400">Select a class above to list students for promotion.</div>}
      <div><h3 className="mb-1.5 text-sm font-semibold text-navy-800">Promotion history</h3>
        <DataTable data={history} exportName="promotion-history" selectable={false} dateField="date" defaultSort={{ id: 'date', desc: true }}
          columns={[{ key: 'date', label: 'Date', type: 'date' }, { key: 'student', label: 'Student' }, { key: 'from', label: 'From Class' }, { key: 'fromYear', label: 'From Year' }, { key: 'to', label: 'To Class' }, { key: 'toYear', label: 'To Year' }, { key: 'result', label: 'Result', type: 'badge' }, { key: 'remarks', label: 'Remarks' }]}
          filters={[{ key: 'result', label: 'Result' }, { key: 'toYear', label: 'To Year' }]} /></div>
      <ConfirmDialog open={confirm} tone="primary" title="Confirm promotion" confirmLabel="Apply" message={`${picked.length} student(s) will be marked "${result}" ${result === 'Promoted' ? `to ${cm[toClass] ? clsLabel(cm[toClass]) : '—'}` : ''} for ${toYear}. Past records are retained in history.`} onConfirm={run} onCancel={() => setConfirm(false)} />
    </div>
  )
}
