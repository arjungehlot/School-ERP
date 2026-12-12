import { useState } from 'react'
import { Printer } from 'lucide-react'
import DataTable from '../../components/common/DataTable'
import { Combobox, Field } from '../../components/common/FormField'
import PrintSheet from '../../components/common/PrintSheet'
import { DocShell } from '../../components/common/PrintDocs'
import StatusBadge from '../../components/common/StatusBadge'
import { useDb } from '../../services/dataService'
import { examSummary } from '../../services/academicService'
import { summarize } from '../../services/attendanceService'
import { clsLabel } from '../../utils/fieldHelpers'
import { fdate } from '../../utils/format'

function Card({ student, cls, exam, r, att, teacher }) {
  return (
    <div className="page-break"><DocShell title="Report Card" number={student.admissionNo} date={new Date().toISOString().slice(0, 10)}>
      <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 rounded-lg bg-slate-50 p-3 text-[11.5px]">{[['Student', student.name], ['Admission No', student.admissionNo], ['Class', clsLabel(cls)], ['Roll No', student.rollNumber], ['Examination', exam.name], ['Date of Birth', fdate(student.dob)], ['Father', student.fatherName], ['Class Teacher', teacher?.name || '—']].map(([k, v]) => <p key={k}><span className="text-slate-500">{k}: </span><b>{v}</b></p>)}</div>
      <table className="mt-3 w-full border-collapse text-[11.5px]"><thead><tr>{['Subject', 'Max', 'Pass', 'Obtained', 'Grade', 'Result'].map((h, i) => <th key={h} className={`border border-slate-300 bg-slate-100 px-2 py-1.5 ${i ? 'text-center' : 'text-left'}`}>{h}</th>)}</tr></thead>
        <tbody>{r.subjects.map((s) => <tr key={s.subjectId}><td className="border border-slate-300 px-2 py-1">{s.subject}</td><td className="border border-slate-300 px-2 text-center">{s.max}</td><td className="border border-slate-300 px-2 text-center">{s.pass}</td><td className="border border-slate-300 px-2 text-center font-semibold">{s.marks}</td><td className="border border-slate-300 px-2 text-center">{s.grade}</td><td className={`border border-slate-300 px-2 text-center ${s.failed ? 'text-rose-600' : ''}`}>{s.failed ? 'Fail' : 'Pass'}</td></tr>)}</tbody>
        <tfoot><tr className="font-semibold"><td className="border border-slate-300 bg-slate-50 px-2 py-1">Total</td><td className="border border-slate-300 bg-slate-50 text-center">{r.max}</td><td className="border border-slate-300 bg-slate-50" /><td className="border border-slate-300 bg-slate-50 text-center">{r.total}</td><td className="border border-slate-300 bg-slate-50 text-center">{r.grade}</td><td className="border border-slate-300 bg-slate-50 text-center">{r.result}</td></tr></tfoot></table>
      <div className="mt-3 flex gap-6 text-[12px]"><span>Percentage: <b>{r.pct}%</b></span><span>Class Rank: <b>{r.rank}</b></span><span>Attendance: <b>{att.pct}%</b></span><span>Overall Result: <b>{r.result}</b></span></div>
      <p className="mt-2 text-[10.5px] text-slate-400">Grading: A+ ≥90 · A ≥80 · B+ ≥70 · B ≥60 · C ≥50 · D ≥33 · E &lt;33</p>
    </DocShell></div>
  )
}
export default function ReportCards() {
  const db = useDb(['examinations', 'classes', 'students', 'attendance', 'employees', 'results'])
  const [examId, setExam] = useState(db.examinations.find((e) => e.status === 'Completed')?.id || ''); const [classId, setClass] = useState(db.classes[0]?.id || '')
  const [open, setOpen] = useState(null)
  const exam = db.examinations.find((e) => e.id === examId); const cls = db.classes.find((c) => c.id === classId)
  const sum = examSummary(examId); const teacher = db.employees.find((e) => e.id === cls?.classTeacherId)
  const list = db.students.filter((s) => s.classId === classId && s.status === 'Active').sort((a, b) => a.rollNumber - b.rollNumber).map((s) => ({ ...s, ...(sum[s.id] ? { total: sum[s.id].total, pct: sum[s.id].pct, grade: sum[s.id].grade, rank: sum[s.id].rank, result: sum[s.id].result } : { result: 'Pending' }) }))
  const render = (ids) => ids.map((id) => { const s = db.students.find((x) => x.id === id); return sum[id] ? <Card key={id} student={s} cls={cls} exam={exam} r={sum[id]} att={summarize(db.attendance.filter((a) => a.studentId === id))} teacher={teacher} /> : null })
  return (
    <div className="space-y-2">
      <div className="card grid grid-cols-2 items-end gap-2.5 p-3 md:grid-cols-4">
        <Field label="Examination"><Combobox clearable={false} value={examId} onChange={setExam} options={db.examinations.map((e) => ({ value: e.id, label: e.name }))} /></Field>
        <Field label="Class & Section"><Combobox clearable={false} value={classId} onChange={setClass} options={db.classes.map((c) => ({ value: c.id, label: clsLabel(c) }))} /></Field>
        <button className="btn-primary" onClick={() => setOpen(list.filter((s) => sum[s.id]).map((s) => s.id))}><Printer size={14} />Print all report cards</button>
      </div>
      <DataTable data={list} selectable={false} exportName="report-cards" defaultPageSize={25} onRowClick={(r) => sum[r.id] && setOpen([r.id])}
        columns={[{ key: 'rollNumber', label: 'Roll', type: 'number' }, { key: 'admissionNo', label: 'Admission No', type: 'mono' }, { key: 'name', label: 'Student' }, { key: 'total', label: 'Total', type: 'number' }, { key: 'pct', label: 'Percentage', type: 'percent' }, { key: 'grade', label: 'Grade', type: 'badge' }, { key: 'rank', label: 'Rank', type: 'number' }, { key: 'result', label: 'Result', type: 'badge' }]}
        rowActions={[{ icon: Printer, label: 'Report card', show: (r) => !!sum[r.id], onClick: (r) => setOpen([r.id]) }]} />
      <PrintSheet open={!!open} onClose={() => setOpen(null)} title="Report Card" filename={`report-card-${cls ? clsLabel(cls) : ''}`}>{open && render(open)}</PrintSheet>
    </div>
  )
}
