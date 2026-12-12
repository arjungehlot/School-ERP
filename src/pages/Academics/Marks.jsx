import { useMemo, useState } from 'react'
import { Save } from 'lucide-react'
import { toast } from 'sonner'
import Tabs from '../../components/common/Tabs'
import DataTable from '../../components/common/DataTable'
import { Combobox, Field } from '../../components/common/FormField'
import StatusBadge from '../../components/common/StatusBadge'
import { useDb, log, uid } from '../../services/dataService'
import { load, save } from '../../services/storageService'
import { examSummary } from '../../services/academicService'
import { clsLabel } from '../../utils/fieldHelpers'
import { useCan } from '../../hooks/usePermission'
import { gradeOf } from '../../utils/format'

export default function Marks() {
  const db = useDb(['examinations', 'classes', 'students', 'subjects', 'results'])
  const can = useCan('academics')
  const [t, setT] = useState('entry')
  const [examId, setExam] = useState(db.examinations.find((e) => e.status === 'Completed')?.id || ''); const [classId, setClass] = useState(db.classes[0]?.id || ''); const [subjectId, setSub] = useState('')
  const [vals, setVals] = useState({}); const [touched, setTouched] = useState(false)
  const cls = db.classes.find((c) => c.id === classId)
  const subjects = db.subjects.filter((s) => s.className === cls?.className)
  const subject = subjects.find((s) => s.id === subjectId)
  const students = db.students.filter((s) => s.classId === classId && s.status === 'Active').sort((a, b) => a.rollNumber - b.rollNumber)
  const existing = useMemo(() => { const m = {}; db.results.forEach((r) => { if (r.examId === examId && r.subjectId === subjectId) m[r.studentId] = r }); return m }, [db.results, examId, subjectId])
  const get = (id) => (vals[id] !== undefined ? vals[id] : existing[id]?.marks ?? '')
  const doSave = () => {
    if (!subject) return toast.error('Select a subject')
    const errs = []; const next = load('results').slice(); const idx = new Map(next.map((r, i) => [`${r.examId}|${r.studentId}|${r.subjectId}`, i])); let n = 0
    for (const s of students) {
      const v = get(s.id); if (v === '' || v === undefined) continue
      const m = Number(v); if (Number.isNaN(m) || m < 0 || m > subject.maxMarks) { errs.push(s.name); continue }
      const key = `${examId}|${s.id}|${subjectId}`
      if (idx.has(key)) next[idx.get(key)] = { ...next[idx.get(key)], marks: m }; else next.push({ id: uid('RES'), examId, studentId: s.id, subjectId, marks: m, remarks: '' })
      n++
    }
    if (errs.length) return toast.error(`Invalid marks (0–${subject.maxMarks}) for: ${errs.slice(0, 3).join(', ')}${errs.length > 3 ? '…' : ''}`)
    save('results', next); log('Marks entry', 'results', '', `${subject.name} · ${cls.className}-${cls.section}: ${n} students`); setVals({}); setTouched(false); toast.success(`Saved marks for ${n} students`)
  }
  const summary = useMemo(() => { const s = examSummary(examId); return students.map((st) => ({ id: st.id, roll: st.rollNumber, name: st.name, ...(s[st.id] || {}), total: s[st.id]?.total ?? 0, max: s[st.id]?.max ?? 0, pct: s[st.id]?.pct ?? 0, grade: s[st.id]?.grade || '—', result: s[st.id]?.result || 'Pending', rank: s[st.id]?.rank || '—' })) }, [examId, students, db.results])
  const exOpts = db.examinations.map((e) => ({ value: e.id, label: e.name })); const clOpts = db.classes.map((c) => ({ value: c.id, label: clsLabel(c) }))
  return (
    <div className="space-y-2">
      <Tabs value={t} onChange={setT} className="rounded-t-xl bg-white" tabs={[{ key: 'entry', label: 'Marks Entry' }, { key: 'results', label: 'Result Generation & Performance' }]} />
      <div className="card grid grid-cols-2 items-end gap-2.5 p-3 md:grid-cols-4">
        <Field label="Examination"><Combobox clearable={false} value={examId} onChange={(v) => { setExam(v); setVals({}) }} options={exOpts} /></Field>
        <Field label="Class & Section"><Combobox clearable={false} value={classId} onChange={(v) => { setClass(v); setSub(''); setVals({}) }} options={clOpts} /></Field>
        {t === 'entry' && <Field label="Subject"><Combobox clearable={false} value={subjectId} onChange={(v) => { setSub(v); setVals({}) }} options={subjects.map((s) => ({ value: s.id, label: `${s.name} (max ${s.maxMarks})` }))} /></Field>}
        {t === 'entry' && <button className="btn-primary" disabled={!can('edit') || !subject || !touched} onClick={doSave}><Save size={14} />Save marks</button>}
      </div>
      {t === 'entry' ? (subject ? (
        <DataTable data={students.map((s) => ({ ...s }))} selectable={false} defaultPageSize={50} exportName="marks-entry" searchPlaceholder="Search student…" pageSizes={[25, 50, 100]}
          columns={[{ key: 'rollNumber', label: 'Roll', type: 'number' }, { key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'name', label: 'Student' },
            { key: 'marks', label: `Marks (/${subject.maxMarks})`, sortable: false, noExport: true, render: (r) => <input type="number" min={0} max={subject.maxMarks} disabled={!can('edit')} value={get(r.id)} onChange={(e) => { setVals({ ...vals, [r.id]: e.target.value }); setTouched(true) }} className="input !h-6 w-20 text-right" /> },
            { key: 'grade', label: 'Grade', render: (r) => { const v = get(r.id); return v === '' ? '—' : <StatusBadge value={gradeOf((Number(v) / subject.maxMarks) * 100)} tone="blue" /> }, noExport: true }, { key: 'pass', label: 'Result', noExport: true, render: (r) => { const v = get(r.id); return v === '' ? '—' : <StatusBadge value={Number(v) >= subject.passMarks ? 'Pass' : 'Fail'} /> } }]} />
      ) : <div className="card p-6 text-center text-sm text-slate-400">Select a subject to enter or edit marks.</div>) : (
        <DataTable data={summary} selectable={false} exportName="class-results" defaultSort={{ id: 'rank', desc: false }} defaultPageSize={25} filters={[{ key: 'result', label: 'Result' }, { key: 'grade', label: 'Grade' }]}
          columns={[{ key: 'roll', label: 'Roll', type: 'number' }, { key: 'name', label: 'Student' }, { key: 'total', label: 'Total Marks', type: 'number' }, { key: 'max', label: 'Out of', type: 'number' }, { key: 'pct', label: 'Percentage', type: 'percent' }, { key: 'grade', label: 'Grade', type: 'badge' }, { key: 'rank', label: 'Class Rank', type: 'number' }, { key: 'result', label: 'Result', type: 'badge' }]} />
      )}
    </div>
  )
}
